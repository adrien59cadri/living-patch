import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  loadTaxa: vi.fn(),
  saveTaxa: vi.fn(),
  image: vi.fn(),
  status: vi.fn(),
  name: vi.fn(),
}));

vi.mock('../../lib/taxa-file.js', () => ({
  TAXA_PATH: '/test/taxa.json',
  loadTaxa: mocks.loadTaxa,
  saveTaxa: mocks.saveTaxa,
  resolveCommonName: (name: string | { en: string }) => typeof name === 'string' ? name : name.en,
}));
vi.mock('../../lib/wikipedia-scraper.js', () => ({
  scrapeCommonsImage: mocks.image,
  scrapeConservationStatus: mocks.status,
}));
vi.mock('../../lib/wikipedia-names.js', () => ({ fetchLangName: mocks.name }));

import { main as images } from '../../cli/fetch-images.js';
import { main as repair } from '../../cli/fix-broken-images.js';
import { main as names } from '../../cli/fetch-names.js';
import { main as status } from '../../cli/fetch-conservation-status.js';
import { RequestClient } from '../../lib/request.js';

const image = {
  url: 'https://example.org/a.jpg', author: 'A', source_url: 'https://example.org/a',
  license: 'CC BY 4.0', license_url: 'https://creativecommons.org/licenses/by/4.0/',
};
const commonsImage = { ...image, attribution: null };
const commands = [
  { name: 'images', run: images, lookup: mocks.image, result: commonsImage, args: [] },
  { name: 'names', run: names, lookup: mocks.name, result: 'Chêne', args: ['--lang', 'fr'] },
  { name: 'status', run: status, lookup: mocks.status, result: 'LC', args: [] },
  { name: 'repair', run: repair, lookup: mocks.image, result: commonsImage, args: [] },
];

function taxa(count: number) {
  return { taxa: Array.from({ length: count }, (_, i) => ({
    id: `plant_test-${i}`,
    common_name: `Test ${i}`,
    latin_name: `Testus species${i}`,
  })) };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
});

describe.each(commands)('$name command', ({ run, lookup, result, args }) => {
  it('reports found, missing and unavailable separately without writing in check mode', async () => {
    const data = taxa(3);
    const before = structuredClone(data);
    mocks.loadTaxa.mockReturnValue(data);
    lookup.mockResolvedValueOnce(result).mockResolvedValueOnce(null).mockRejectedValueOnce(new Error('refused'));

    const code = await run([...args, '--delay', '0', '--check']);

    expect(code).toBe(1);
    expect(data).toEqual(before);
    expect(mocks.saveTaxa).not.toHaveBeenCalled();
    const output = vi.mocked(console.log).mock.calls.flat().join('\n');
    expect(output).toMatch(/found:\s*1/i);
    expect(output).toMatch(/not found:\s*1/i);
    expect(output).toMatch(/could not ask:\s*1/i);
  });

  it('saves completed changes before the end of a long run', async () => {
    mocks.loadTaxa.mockReturnValue(taxa(12));
    let savesBeforeLastLookup = 0;
    lookup.mockImplementation(async () => {
      if (lookup.mock.calls.length === 12) savesBeforeLastLookup = mocks.saveTaxa.mock.calls.length;
      return result;
    });

    expect(await run([...args, '--delay', '0'])).toBe(0);
    expect(savesBeforeLastLookup).toBeGreaterThan(0);
  });

  it('stops if a checkpoint cannot be saved', async () => {
    mocks.loadTaxa.mockReturnValue(taxa(12));
    mocks.saveTaxa.mockImplementationOnce(() => { throw new Error('disk full'); });
    lookup.mockResolvedValue(result);

    await expect(run([...args, '--delay', '0'])).rejects.toThrow('disk full');
    expect(lookup).toHaveBeenCalledTimes(10);
  });
});

it('repairs confirmed missing images but leaves an unavailable image intact', async () => {
  vi.useFakeTimers();
  const data = { taxa: [
    { ...taxa(1).taxa[0], image: { url: 'https://example.org/missing.jpg', author: 'Old' } },
    { ...taxa(1).taxa[0], image: { url: 'https://example.org/busy.jpg', author: 'Old' } },
  ] };
  mocks.loadTaxa.mockReturnValue(data);
  mocks.image.mockResolvedValue(commonsImage);
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockImplementation(async () => new Response(null, { status: 429 }));
  vi.stubGlobal('fetch', fetchMock);
  try {
    const result = repair(['--delay', '0']);
    await vi.runAllTimersAsync();
    expect(await result).toBe(1);
    expect(data.taxa[0].image).toEqual(image);
    expect(data.taxa[1].image.url).toBe('https://example.org/busy.jpg');
    expect(mocks.image).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

it('does not save a photo with incomplete Commons credits', async () => {
  const data = taxa(1);
  mocks.loadTaxa.mockReturnValue(data);
  mocks.image.mockResolvedValue({ ...commonsImage, author: null });
  expect(await images(['--delay', '0'])).toBe(0);
  expect(data.taxa[0]).not.toHaveProperty('image');
  expect(mocks.saveTaxa).not.toHaveBeenCalled();
  expect(vi.mocked(console.log).mock.calls.flat().join('\n')).toMatch(/needs a person/i);
});

it('updates credits for the existing file without replacing its photo', async () => {
  const url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Oak.jpg/960px-Oak.jpg';
  const data = { taxa: [{ ...taxa(1).taxa[0], image: { url, author: 'Old' } }] };
  mocks.loadTaxa.mockReturnValue(data);
  const fetch = vi.spyOn(RequestClient.prototype, 'fetch').mockResolvedValue(new Response(JSON.stringify({
    query: { pages: [{ title: 'File:Oak.jpg', imageinfo: [{
      url: 'https://upload.wikimedia.org/original.jpg',
      descriptionurl: 'https://commons.wikimedia.org/wiki/File:Oak.jpg',
      extmetadata: {
        Artist: { value: 'New author' },
        LicenseShortName: { value: 'CC BY 4.0' },
        LicenseUrl: { value: 'https://creativecommons.org/licenses/by/4.0/' },
      },
    }] }] },
  })));
  try {
    expect(await images(['--credits', '--delay', '0'])).toBe(0);
    expect(data.taxa[0].image).toMatchObject({
      url, author: 'New author', license: 'CC BY 4.0', source_url: 'https://commons.wikimedia.org/wiki/File:Oak.jpg',
    });
    expect(mocks.saveTaxa).toHaveBeenCalled();
    expect(mocks.image).not.toHaveBeenCalled();
  } finally {
    fetch.mockRestore();
  }
});

it('reviews credits in check mode without changing the saved taxon', async () => {
  const image = { url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Oak.jpg', author: 'Old' };
  const data = { taxa: [{ ...taxa(1).taxa[0], image: { ...image } }] };
  mocks.loadTaxa.mockReturnValue(data);
  const fetch = vi.spyOn(RequestClient.prototype, 'fetch').mockResolvedValue(new Response(JSON.stringify({
    query: { pages: [{ title: 'File:Oak.jpg', imageinfo: [{
      url: image.url, descriptionurl: 'https://commons.wikimedia.org/wiki/File:Oak.jpg',
      extmetadata: { Artist: { value: 'New' }, LicenseShortName: { value: 'CC BY 4.0' }, LicenseUrl: { value: 'https://creativecommons.org/licenses/by/4.0/' } },
    }] }] },
  })));
  try {
    expect(await images(['--credits', '--check', '--delay', '0'])).toBe(0);
    expect(data.taxa[0].image).toEqual(image);
    expect(mocks.saveTaxa).not.toHaveBeenCalled();
  } finally {
    fetch.mockRestore();
  }
});

it('checks 60 existing photos in batches of 50 and 10 without saving', async () => {
  const data = { taxa: taxa(60).taxa.map((taxon, i) => ({
    ...taxon, image: { url: `https://upload.wikimedia.org/wikipedia/commons/a/ab/Photo${i}.jpg`, author: 'Old' },
  })) };
  mocks.loadTaxa.mockReturnValue(data);
  const fetch = vi.spyOn(RequestClient.prototype, 'fetch').mockImplementation(async (url) => {
    const titles = new URL(String(url)).searchParams.get('titles')!.split('|');
    return new Response(JSON.stringify({ query: { pages: titles.map(title => ({
      title, imageinfo: [{
        url: `https://upload.wikimedia.org/${title.slice(5)}`,
        descriptionurl: `https://commons.wikimedia.org/wiki/${title}`,
        extmetadata: { Artist: { value: 'Author' }, LicenseShortName: { value: 'Public domain' } },
      }],
    })).reverse() } }));
  });
  try {
    expect(await images(['--credits', '--check', '--delay', '0'])).toBe(0);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls.map(([url]) => new URL(String(url)).searchParams.get('titles')!.split('|').length)).toEqual([50, 10]);
    expect(mocks.saveTaxa).not.toHaveBeenCalled();
    expect(vi.mocked(console.log).mock.calls.flat().join('\n')).toMatch(/found:\s*60/i);
  } finally {
    fetch.mockRestore();
  }
});

it('distinguishes a missing Commons file from invalid and unavailable requests in a batch', async () => {
  const data = { taxa: taxa(3).taxa.map((taxon, i) => ({
    ...taxon, image: { url: i === 1 ? 'https://example.org/photo.jpg'
      : `https://upload.wikimedia.org/wikipedia/commons/a/ab/Photo${i}.jpg`, author: 'Old' },
  })) };
  mocks.loadTaxa.mockReturnValue(data);
  const fetch = vi.spyOn(RequestClient.prototype, 'fetch').mockResolvedValue(new Response(JSON.stringify({
    query: { pages: [{ title: 'File:Photo0.jpg', missing: true }, {
      title: 'File:Photo2.jpg', imageinfo: [{
        url: 'https://upload.wikimedia.org/Photo2.jpg',
        descriptionurl: 'https://commons.wikimedia.org/wiki/File:Photo2.jpg',
        extmetadata: { Artist: { value: 'Author' }, LicenseShortName: { value: 'CC0' } },
      }],
    }] },
  })));
  try {
    expect(await images(['--credits', '--check', '--delay', '0'])).toBe(1);
    const output = vi.mocked(console.log).mock.calls.flat().join('\n');
    expect(output).toMatch(/found:\s*1/i);
    expect(output).toMatch(/not found:\s*1/i);
    expect(output).toMatch(/could not ask:\s*1/i);
    expect(mocks.saveTaxa).not.toHaveBeenCalled();
  } finally {
    fetch.mockRestore();
  }
});

it('reports every file in an unavailable Commons batch without changing photos', async () => {
  const data = { taxa: taxa(2).taxa.map((taxon, i) => ({
    ...taxon, image: { url: `https://upload.wikimedia.org/wikipedia/commons/a/ab/Photo${i}.jpg`, author: 'Old' },
  })) };
  const before = structuredClone(data);
  mocks.loadTaxa.mockReturnValue(data);
  const fetch = vi.spyOn(RequestClient.prototype, 'fetch').mockRejectedValue(new Error('refused'));
  try {
    expect(await images(['--credits', '--delay', '0'])).toBe(1);
    expect(data).toEqual(before);
    expect(mocks.saveTaxa).not.toHaveBeenCalled();
    expect(vi.mocked(console.log).mock.calls.flat().join('\n')).toMatch(/could not ask:\s*2/i);
  } finally {
    fetch.mockRestore();
  }
});
