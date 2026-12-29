import { describe, expect, it, vi } from 'vitest';
import { assessCommonsPhoto, commonsFileLink, commonsPhoto, fetchCommonsPhoto, fetchCommonsPhotos } from '../../lib/commons.js';
import { RequestClient } from '../../lib/request.js';

const answer = {
  query: { pages: [{
    title: 'File:Example.jpg',
    imageinfo: [{
      url: 'https://upload.wikimedia.org/original.jpg?tracking=1',
      thumburl: 'https://upload.wikimedia.org/thumb.jpg?tracking=1',
      descriptionurl: 'https://commons.wikimedia.org/wiki/File:Example.jpg',
      extmetadata: {
        Artist: { value: '<a href="/wiki/User:Example">A &amp; B</a>' },
        LicenseShortName: { value: 'CC BY-SA 4.0' },
        LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/4.0/' },
        Attribution: { value: 'Credit <b>A &amp; B</b>' },
      },
    }],
  }] },
};

describe('Commons photo metadata', () => {
  it('uses the API author, license, source page and explicit attribution', () => {
    expect(commonsPhoto(answer)).toEqual({
      url: 'https://upload.wikimedia.org/thumb.jpg',
      source_url: 'https://commons.wikimedia.org/wiki/File:Example.jpg',
      author: 'A & B',
      license: 'CC BY-SA 4.0',
      license_url: 'https://creativecommons.org/licenses/by-sa/4.0/',
      attribution: 'Credit A & B',
    });
  });

  it('keeps absent authors and license links visible instead of guessing', () => {
    const data = structuredClone(answer);
    data.query.pages[0].imageinfo[0].extmetadata.Artist.value = 'Unknown';
    data.query.pages[0].imageinfo[0].extmetadata.LicenseUrl.value = '';
    expect(commonsPhoto(data)).toMatchObject({ author: null, license_url: null });
    expect(commonsPhoto({ query: { pages: [{ title: 'File:Missing.jpg', missing: true }] } })).toBeNull();
    expect(() => commonsPhoto({ error: { code: 'blocked' } })).toThrow();
  });

  it('asks Commons for the selected file and surfaces a refusal', async () => {
    const client = new RequestClient();
    const fetch = vi.spyOn(client, 'fetch').mockResolvedValue(new Response('', { status: 403 }));
    await expect(fetchCommonsPhoto('/wiki/File:Oak%20tree.jpg', client)).rejects.toThrow('403');
    expect(String(fetch.mock.calls[0][0])).toContain('Oak+tree.jpg');
    await expect(fetchCommonsPhoto('/wiki/Oak', client)).rejects.toThrow('Not a Wikimedia file page');
  });

  it('resolves a thumbnail to its original file and flags incomplete or restricted credits', () => {
    expect(commonsFileLink('https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Oak%20tree.jpg/960px-Oak.jpg'))
      .toBe('/wiki/File%3AOak%20tree.jpg');
    expect(commonsFileLink('https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Oak%20tree.jpg/960px-Oak.jpg'))
      .toBe('/wiki/File%3AOak%20tree.jpg');
    expect(() => commonsFileLink('https://example.org/photo.jpg')).toThrow('Not a Commons upload');
    const photo = commonsPhoto(answer)!;
    expect(assessCommonsPhoto(photo)).toMatchObject({ status: 'ready', image: { author: 'A & B' } });
    expect(assessCommonsPhoto({ ...photo, author: null, license: 'GFDL 1.2', license_url: null }))
      .toMatchObject({ status: 'review', reasons: ['author not supplied', expect.stringContaining('GFDL'), 'license link not supplied'] });
    expect(assessCommonsPhoto({ ...photo, license: 'CC BY-NC 4.0' }).status).toBe('review');
  });

  it('accepts public-domain and CC0 photos without a license link', () => {
    const photo = commonsPhoto(answer)!;
    for (const license of ['Public domain', 'CC0', 'CC0 1.0']) {
      expect(assessCommonsPhoto({ ...photo, license, license_url: null }))
        .toMatchObject({ status: 'ready', image: { license } });
      expect(assessCommonsPhoto({ ...photo, license, license_url: null }))
        .not.toHaveProperty('image.license_url');
    }
    expect(assessCommonsPhoto({ ...photo, license_url: null }).status).toBe('review');
  });

  it('matches batch responses through normalization and redirects, including missing and duplicate titles', async () => {
    const client = new RequestClient();
    const page = answer.query.pages[0];
    const fetch = vi.spyOn(client, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      query: {
        normalized: [{ from: 'File:old name.jpg', to: 'File:Old name.jpg' }],
        redirects: [{ from: 'File:Old name.jpg', to: 'File:Example.jpg' }],
        pages: [{ title: 'File:Missing.jpg', missing: true }, page],
      },
    })));
    const results = await fetchCommonsPhotos([
      '/wiki/File:old_name.jpg', '/wiki/File:Missing.jpg', '/wiki/File:Example.jpg',
    ], client);
    expect(results).toEqual([commonsPhoto(answer), null, commonsPhoto(answer)]);
    const url = new URL(String(fetch.mock.calls[0][0]));
    expect(url.searchParams.get('titles')).toBe('File:old name.jpg|File:Missing.jpg|File:Example.jpg');
    expect(fetch).toHaveBeenCalledOnce();
  });
});
