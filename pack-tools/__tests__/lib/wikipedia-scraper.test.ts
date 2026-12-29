/**
 * Unit tests for Wikipedia scraper
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { extractConservationStatus, extractImageLink, fetchFilePageAndExtractData, fetchWikipediaPage, pageNames, scrapeConservationStatus, scrapeSpeciesImage, userAgent } from '../../lib/wikipedia-scraper.js';

// The scraper uses globalThis.fetch (Node 20+ built-in). Stub it per-test to
// avoid ESM mock-hoisting issues with node-fetch.
const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

// Mock HTML fixtures
const mockInforboxWithImage = `
<!DOCTYPE html>
<html>
<body>
<table class="infobox biota">
  <tr>
    <td colspan="2" style="text-align:center">
      <a href="/wiki/File:Bubo_virginianus_06.jpg" class="image">
        <img src="/wikipedia/commons/thumb/2/23/Bubo_virginianus_06.jpg/200px-Bubo_virginianus_06.jpg" />
      </a>
    </td>
  </tr>
  <tr>
    <th>Other data</th>
    <td>Some value</td>
  </tr>
</table>
</body>
</html>
`;

const mockInforboxWithoutImage = `
<!DOCTYPE html>
<html>
<body>
<table class="infobox biota">
  <tr>
    <th>Scientific name</th>
    <td><i>Some species</i></td>
  </tr>
</table>
</body>
</html>
`;

const mockNoInforbox = `
<!DOCTYPE html>
<html>
<body>
<div>Some page content without infobox</div>
</body>
</html>
`;

const mockFilePageWithAuthor = `
<!DOCTYPE html>
<html>
<body>
<table class="fileinfotpl">
  <tr>
    <td>Date</td>
    <td>2020</td>
  </tr>
  <tr>
    <td id="fileinfotpl_aut">John Doe</td>
    <td>Some other info</td>
  </tr>
</table>
<div id="file">
  <a href="https://upload.wikimedia.org/wikipedia/commons/2/23/Bubo_virginianus_06.jpg">Original file</a>
</div>
</body>
</html>
`;

const mockFilePageWithoutId = `
<!DOCTYPE html>
<html>
<body>
<table class="fileinfotpl">
  <tr>
    <td>Author</td>
    <td>Jane Smith</td>
  </tr>
</table>
<a href="https://upload.wikimedia.org/wikipedia/commons/3/33/Test_image.jpg">Original file</a>
</body>
</html>
`;

describe('Wikipedia Scraper', () => {
  it('treats a successful HTTP response containing a block page as unavailable', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '<html><body>Request unsuccessful. Incapsula incident ID: 123</body></html>',
    });
    await expect(fetchWikipediaPage('Example')).rejects.toThrow(/blocked/i);
    await expect(fetchFilePageAndExtractData('/wiki/File:Example.jpg')).rejects.toThrow(/blocked/i);
  });

  describe('extractImageLink', () => {
    it('should extract image link from infobox biota', () => {
      const link = extractImageLink(mockInforboxWithImage);
      expect(link).toBe('/wiki/File:Bubo_virginianus_06.jpg');
    });

    it('should return null when infobox has no image', () => {
      const link = extractImageLink(mockInforboxWithoutImage);
      expect(link).toBeNull();
    });

    it('should return null when no infobox present', () => {
      const link = extractImageLink(mockNoInforbox);
      expect(link).toBeNull();
    });

    it('should return null for invalid HTML', () => {
      const link = extractImageLink('');
      expect(link).toBeNull();
    });
  });

  describe('fetchFilePageAndExtractData', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should extract author from fileinfotpl_aut id field', async () => {
      // Mock fetch
      fetchMock.mockResolvedValue({
        ok: true,
        text: async () => mockFilePageWithAuthor,
      });

      const result = await fetchFilePageAndExtractData('/wiki/File:Test.jpg');

      expect(result).toMatchObject({
        url: 'https://upload.wikimedia.org/wikipedia/commons/2/23/Bubo_virginianus_06.jpg',
        author: 'John Doe',
      });
    });

    it('should take the photo itself, not a banner in its description', async () => {
      const upload = 'https://upload.wikimedia.org/wikipedia/commons';
      fetchMock.mockResolvedValue({
        ok: true,
        text: async () => `<div><img src="${upload}/8/8b/Makro_Freak_bar.jpg"></div>
          <div id="file"><a href="#"><img src="${upload}/b/bf/Mallard.jpg"></a></div>`,
      });
      expect((await fetchFilePageAndExtractData('/wiki/File:Mallard.jpg'))?.url).toBe(`${upload}/b/bf/Mallard.jpg`);
    });

    it.each([
      ['/wiki/File:Test.jpg', 'https://en.wikipedia.org/wiki/File:Test.jpg'],
      ['//commons.wikimedia.org/wiki/File:Test.jpg', 'https://commons.wikimedia.org/wiki/File:Test.jpg'],
      ['https://commons.wikimedia.org/wiki/File:Test.jpg', 'https://commons.wikimedia.org/wiki/File:Test.jpg'],
    ])('should fetch the right page for %s', async (link, expected) => {
      fetchMock.mockResolvedValue({ ok: true, text: async () => mockFilePageWithAuthor });

      await fetchFilePageAndExtractData(link);

      expect(fetchMock.mock.calls[0][0]).toBe(expected);
    });

    it('should extract author from Author row fallback', async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        text: async () => mockFilePageWithoutId,
      });

      const result = await fetchFilePageAndExtractData('/wiki/File:Test.jpg');

      expect(result).toMatchObject({
        url: 'https://upload.wikimedia.org/wikipedia/commons/3/33/Test_image.jpg',
        author: 'Jane Smith',
      });
    });

    it('reports a fetch failure rather than treating it as a missing file', async () => {
      fetchMock.mockRejectedValue(new Error('Network error'));

      await expect(fetchFilePageAndExtractData('/wiki/File:Test.jpg')).rejects.toThrow('Network error');
    });

    it('should return null when response is not ok', async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 404,
      });

      const result = await fetchFilePageAndExtractData('/wiki/File:Test.jpg');

      expect(result).toBeNull();
    });

    it('should fall back to Source field when Author is a Wikimedia placeholder', async () => {
      const htmlWithPlaceholderAuthor = `
        <!DOCTYPE html>
        <html>
        <body>
        <table class="fileinfotpl-type-information">
          <tr>
            <td>Author</td>
            <td>This file is lacking author information.</td>
          </tr>
          <tr>
            <td>Source</td>
            <td>U.S. Fish &amp; Wildlife Service</td>
          </tr>
        </table>
        <a href="https://upload.wikimedia.org/wikipedia/commons/b/bf/Indiana_Bat_FWS.jpg">Original file</a>
        </body>
        </html>
      `;

      fetchMock.mockResolvedValue({
        ok: true,
        text: async () => htmlWithPlaceholderAuthor,
      });

      const result = await fetchFilePageAndExtractData('/wiki/File:Indiana_Bat_FWS.jpg');

      expect(result?.author).toBe('U.S. Fish & Wildlife Service');
    });

    it('should fall back to Source when Author is "unknown"', async () => {
      const htmlWithUnknownAuthor = `
        <!DOCTYPE html>
        <html>
        <body>
        <table class="fileinfotpl-type-information">
          <tr>
            <td>Author</td>
            <td>Unknown</td>
          </tr>
          <tr>
            <td>Source</td>
            <td>National Park Service</td>
          </tr>
        </table>
        <a href="https://upload.wikimedia.org/wikipedia/commons/test.jpg">Original file</a>
        </body>
        </html>
      `;

      fetchMock.mockResolvedValue({
        ok: true,
        text: async () => htmlWithUnknownAuthor,
      });

      const result = await fetchFilePageAndExtractData('/wiki/File:Test.jpg');

      expect(result?.author).toBe('National Park Service');
    });

    it('should use "Wikimedia Commons" as author fallback when not found', async () => {
      const htmlWithoutAuthor = `
        <!DOCTYPE html>
        <html>
        <body>
        <a href="https://upload.wikimedia.org/wikipedia/commons/test.jpg">Original file</a>
        </body>
        </html>
      `;

      fetchMock.mockResolvedValue({
        ok: true,
        text: async () => htmlWithoutAuthor,
      });

      const result = await fetchFilePageAndExtractData('/wiki/File:Test.jpg');

      expect(result?.author).toBe('Wikimedia Commons');
    });

    it.each(['/wiki/File:Test.jpg', '//en.wikipedia.org/wiki/File:Test.jpg', 'https://en.wikipedia.org/wiki/File:Test.jpg'])(
      'finds the file page from %s', async link => {
        fetchMock.mockResolvedValue({ ok: true, text: async () => mockFilePageWithAuthor });
        await fetchFilePageAndExtractData(link);
        expect(fetchMock).toHaveBeenCalledWith('https://en.wikipedia.org/wiki/File:Test.jpg', expect.anything());
      });

    it('should convert relative URLs to absolute Wikimedia URLs', async () => {
      const htmlWithRelativeUrl = `
        <!DOCTYPE html>
        <html>
        <body>
        <a href="//upload.wikimedia.org/wikipedia/commons/test.jpg">Original file</a>
        </body>
        </html>
      `;

      fetchMock.mockResolvedValue({
        ok: true,
        text: async () => htmlWithRelativeUrl,
      });

      const result = await fetchFilePageAndExtractData('/wiki/File:Test.jpg');

      expect(result?.url).toMatch(/^https:/);
    });
  });

  describe('scrapeSpeciesImage', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should prioritize scientific name over common name', async () => {
      const mockPageWithImage = `
        <!DOCTYPE html>
        <html>
        <body>
        <table class="infobox biota">
          <tr>
            <td colspan="2">
              <a href="/wiki/File:Scientific_name_image.jpg" class="image">
                <img src="/test.jpg" />
              </a>
            </td>
          </tr>
        </table>
        </body>
        </html>
      `;

      const mockFilePageWithImage = `
        <!DOCTYPE html>
        <html>
        <body>
        <img src="//upload.wikimedia.org/wikipedia/commons/thumb/test.jpg" />
        <table class="fileinfotpl-type-information">
          <tr><td>Author</td><td>John Doe</td></tr>
        </table>
        </body>
        </html>
      `;

      fetchMock.mockImplementation(async (url: string | URL) => {
        const urlStr = url.toString();
        if (urlStr.includes('File:')) {
          return {
            ok: true,
            text: async () => mockFilePageWithImage,
          };
        }
        return {
          ok: true,
          text: async () => mockPageWithImage,
        };
      });

      const result = await scrapeSpeciesImage('Quercus alba', 'White Oak');

      expect(result).toBeTruthy();
      expect(result?.author).toBe('John Doe');
    });

    it('should handle spp. names by trying genus as fallback', async () => {
      const mockGenusPageWithImage = `
        <!DOCTYPE html>
        <html>
        <body>
        <table class="infobox biota">
          <tr>
            <td colspan="2">
              <a href="/wiki/File:Genus_image.jpg" class="image">
                <img src="/test.jpg" />
              </a>
            </td>
          </tr>
        </table>
        </body>
        </html>
      `;

      const mockFilePageWithImage = `
        <!DOCTYPE html>
        <html>
        <body>
        <img src="//upload.wikimedia.org/wikipedia/commons/thumb/genus.jpg" />
        <table class="fileinfotpl-type-information">
          <tr><td>Author</td><td>Jane Smith</td></tr>
        </table>
        </body>
        </html>
      `;

      fetchMock.mockImplementation(async (url: string | URL) => {
        const urlStr = url.toString();
        if (urlStr.includes('File:')) {
          return {
            ok: true,
            text: async () => mockFilePageWithImage,
          };
        }
        // Return success only for genus name
        if (urlStr.includes('Solidago') && !urlStr.includes('spp')) {
          return {
            ok: true,
            text: async () => mockGenusPageWithImage,
          };
        }
        return { ok: false, status: 404 };
      });

      const result = await scrapeSpeciesImage('Solidago spp.', 'Goldenrod');

      expect(result).toBeTruthy();
      expect(result?.author).toBe('Jane Smith');
    });

    it('should fall back to common name if scientific name fails', async () => {
      const mockPageWithImage = `
        <!DOCTYPE html>
        <html>
        <body>
        <table class="infobox biota">
          <tr>
            <td colspan="2">
              <a href="/wiki/File:Common_name_image.jpg" class="image">
                <img src="/test.jpg" />
              </a>
            </td>
          </tr>
        </table>
        </body>
        </html>
      `;

      const mockFilePageWithImage = `
        <!DOCTYPE html>
        <html>
        <body>
        <img src="//upload.wikimedia.org/wikipedia/commons/thumb/test.jpg" />
        <table class="fileinfotpl-type-information">
          <tr><td>Author</td><td>Test Author</td></tr>
        </table>
        </body>
        </html>
      `;

      fetchMock.mockImplementation(async (url: string | URL) => {
        const urlStr = url.toString();
        if (urlStr.includes('File:')) {
          return {
            ok: true,
            text: async () => mockFilePageWithImage,
          };
        }
        // Succeed only on common name, not scientific name
        if (urlStr.includes('Common_Name')) {
          return {
            ok: true,
            text: async () => mockPageWithImage,
          };
        }
        return { ok: false, status: 404 };
      });

      const result = await scrapeSpeciesImage('Nonexistent scientificname', 'Common Name');

      expect(result).toBeTruthy();
      expect(result?.author).toBe('Test Author');
    });

    it('should return null when all names fail', async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 404,
      });

      const result = await scrapeSpeciesImage('Fake species name', 'Also fake');

      expect(result).toBeNull();
    });

    it('should include source_url pointing to the Wikipedia page', async () => {
      const mockPageWithImage = `
        <!DOCTYPE html>
        <html><body>
        <table class="infobox biota">
          <tr><td colspan="2">
            <a href="/wiki/File:Quercus_alba.jpg" class="image"><img src="/test.jpg" /></a>
          </td></tr>
        </table>
        </body></html>
      `;
      const mockFilePage = `
        <!DOCTYPE html>
        <html><body>
        <img src="//upload.wikimedia.org/wikipedia/commons/thumb/q/qa/Quercus_alba.jpg" />
        <table class="fileinfotpl-type-information">
          <tr><td>Author</td><td>Forest Service</td></tr>
        </table>
        </body></html>
      `;

      fetchMock.mockImplementation(async (url: string | URL) => {
        const urlStr = url.toString();
        return {
          ok: true,
          text: async () => (urlStr.includes('File:') ? mockFilePage : mockPageWithImage),
        };
      });

      const result = await scrapeSpeciesImage('Quercus alba', 'White Oak');

      expect(result?.source_url).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
      expect(result?.source_url).toContain('Quercus_alba');
    });

    it('should prioritize commons images over other image sources', async () => {
      const mockFilePageWithCommonsImage = `
        <!DOCTYPE html>
        <html>
        <body>
        <img src="//upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Real_photo.jpg" />
        <img src="//upload.wikimedia.org/wikipedia/en/thumb/logo.svg" />
        <table class="fileinfotpl-type-information">
          <tr><td>Author</td><td>Wildlife Photographer</td></tr>
        </table>
        </body>
        </html>
      `;

      const mockPageWithImage = `
        <!DOCTYPE html>
        <html>
        <body>
        <table class="infobox biota">
          <tr>
            <td colspan="2">
              <a href="/wiki/File:Test.jpg" class="image">
                <img src="/test.jpg" />
              </a>
            </td>
          </tr>
        </table>
        </body>
        </html>
      `;

      fetchMock.mockImplementation(async (url: string | URL) => {
        const urlStr = url.toString();
        if (urlStr.includes('File:')) {
          return {
            ok: true,
            text: async () => mockFilePageWithCommonsImage,
          };
        }
        return {
          ok: true,
          text: async () => mockPageWithImage,
        };
      });

      const result = await scrapeSpeciesImage('Test species', 'Test');

      expect(result?.url).toContain('Real_photo.jpg');
      expect(result?.author).toBe('Wildlife Photographer');
    });
  });
});

describe('asking Wikipedia', () => {
  beforeEach(() => fetchMock.mockReset());

  it('distinguishes a refused page from a missing page', async () => {
    fetchMock.mockResolvedValueOnce(new Response('', { status: 403 }));
    await expect(fetchWikipediaPage('Quercus alba')).rejects.toThrow('403');
    fetchMock.mockResolvedValueOnce(new Response('', { status: 404 }));
    await expect(fetchWikipediaPage('Quercus alba')).resolves.toBeNull();
  });

  it('does not turn a refused page into a missing image or status', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 403 }));
    await expect(scrapeSpeciesImage('Quercus alba', 'White oak')).rejects.toThrow('403');
    await expect(scrapeConservationStatus('Quercus alba', 'White oak')).rejects.toThrow('403');
  });

  it('waits and asks again when it wants fewer requests', async () => {
    vi.useFakeTimers();
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 429, headers: new Headers({ 'retry-after': '3' }) })
      .mockResolvedValueOnce({ ok: true, status: 200, text: async () => 'page' });
    const page = fetchWikipediaPage('Quercus alba');
    await vi.advanceTimersByTimeAsync(2900);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(200);
    expect(await page).toBe('page');
    vi.useRealTimers();
  });

  it('reports an exhausted rate limit rather than a missing page', async () => {
    vi.useFakeTimers();
    fetchMock.mockResolvedValue(new Response('', { status: 429 }));
    const result = expect(fetchWikipediaPage('Quercus alba')).rejects.toThrow('429 after 5 tries');
    await vi.runAllTimersAsync();
    await result;
    expect(fetchMock).toHaveBeenCalledTimes(5);
    vi.useRealTimers();
  });

  it('looks on the page of the group when there is none for the name', () => {
    expect(pageNames('Dolomedes species', 'Fishing Spider')).toEqual(['Dolomedes species', 'Dolomedes', 'Fishing Spider', 'Fishing spider']);
    expect(pageNames('Vespidae family', 'Wasp')).toContain('Vespidae');
    expect(pageNames('Acris gryllus dorsalis', 'Florida Cricket Frog')).toContain('Acris gryllus');
    expect(pageNames('Quercus alba', 'White Oak')).toEqual(['Quercus alba', 'White Oak', 'White oak']);
    expect(pageNames('Lepidoptera order', 'Moth (various species)')[0]).toBe('Moth');
    expect(pageNames(null, 'White Oak')).toEqual(['White Oak', 'White oak']);
  });

  it('leaves out the tracking codes of a picture', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true, status: 200,
      text: async () => '<div id="file"><img src="//upload.wikimedia.org/wikipedia/commons/a/ab/Oak.jpg?utm_source=en.wikipedia.org"></div>',
    });
    expect((await fetchFilePageAndExtractData('/wiki/File:Oak.jpg'))?.url).toBe('https://upload.wikimedia.org/wikipedia/commons/a/ab/Oak.jpg');
  });

  it('tells Wikimedia who to contact, when we say so', () => {
    expect(userAgent('https://example.org/bot')).toBe('LivingPatchBot/1.0 (https://example.org/bot)');
    expect(userAgent('')).not.toContain('()');
  });
});

describe('extractConservationStatus', () => {
  const page = (rating: string, system: string) =>
    `<table class="infobox biota"><tr><th>Conservation status</th></tr><tr><td><img alt="${rating}" src="x.svg"><br>${rating} (${system})</td></tr></table>`;

  it('reads an IUCN rating', () => {
    expect(extractConservationStatus(page('Vulnerable', 'IUCN 3.1'))).toBe('VU');
  });

  it('does not take the rating of another system for one', () => {
    expect(extractConservationStatus(page('Vulnerable', 'NatureServe'))).toBeNull();
  });
});
