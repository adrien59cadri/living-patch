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
  scrapeSpeciesImage: mocks.image,
  scrapeConservationStatus: mocks.status,
}));
vi.mock('../../lib/wikipedia-names.js', () => ({ fetchLangName: mocks.name }));

import { main as images } from '../../cli/fetch-images.js';
import { main as repair } from '../../cli/fix-broken-images.js';
import { main as names } from '../../cli/fetch-names.js';
import { main as status } from '../../cli/fetch-conservation-status.js';

const image = { url: 'https://example.org/a.jpg', author: 'A', source_url: 'https://example.org/a' };
const commands = [
  { name: 'images', run: images, lookup: mocks.image, result: image, args: [] },
  { name: 'names', run: names, lookup: mocks.name, result: 'Chêne', args: ['--lang', 'fr'] },
  { name: 'status', run: status, lookup: mocks.status, result: 'LC', args: [] },
  { name: 'repair', run: repair, lookup: mocks.image, result: image, args: [] },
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
  const data = { taxa: [
    { ...taxa(1).taxa[0], image: { url: 'https://example.org/missing.jpg', author: 'Old' } },
    { ...taxa(1).taxa[0], image: { url: 'https://example.org/busy.jpg', author: 'Old' } },
  ] };
  mocks.loadTaxa.mockReturnValue(data);
  mocks.image.mockResolvedValue(image);
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(new Response(null, { status: 429 }));
  vi.stubGlobal('fetch', fetchMock);
  try {
    expect(await repair(['--delay', '0'])).toBe(1);
    expect(data.taxa[0].image).toEqual(image);
    expect(data.taxa[1].image.url).toBe('https://example.org/busy.jpg');
    expect(mocks.image).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});
