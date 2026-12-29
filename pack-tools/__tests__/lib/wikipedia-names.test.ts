import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchLangLink, resolveWikipediaTitle } from '../../lib/wikipedia-names.js';

const fetchMock = vi.hoisted(() => vi.fn());
vi.stubGlobal('fetch', fetchMock);

beforeEach(() => fetchMock.mockReset());
afterEach(() => { vi.useRealTimers(); });

describe('Wikipedia names', () => {
  it('requests disambiguation metadata and rejects a disambiguation page', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({
      query: { pages: { '1': { title: 'Oak', pageprops: { disambiguation: '' } } } },
    })));
    await expect(resolveWikipediaTitle('Oak')).resolves.toBeNull();
    const url = new URL(fetchMock.mock.calls[0][0].toString());
    expect(url.searchParams.get('prop')).toContain('pageprops');
  });

  it('reports refused title and language requests instead of claiming no name exists', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 403 }));
    await expect(resolveWikipediaTitle('Quercus alba')).rejects.toThrow('403');
    await expect(fetchLangLink('Quercus alba', 'fr')).rejects.toThrow('403');
  });

  it('reports malformed API pages instead of claiming that a name is missing', async () => {
    fetchMock.mockImplementation(async () => new Response(JSON.stringify({ query: { pages: {} } })));
    await expect(resolveWikipediaTitle('Quercus alba')).rejects.toThrow(/no page/i);
    await expect(fetchLangLink('Quercus alba', 'fr')).rejects.toThrow(/no page/i);
  });

  it('waits and retries when the API asks it to slow down', async () => {
    vi.useFakeTimers();
    fetchMock
      .mockResolvedValueOnce(new Response('', { status: 429, headers: { 'retry-after': '3' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ query: { pages: { '1': { title: 'Quercus alba' } } } })));
    const result = resolveWikipediaTitle('Quercus alba');
    await vi.advanceTimersByTimeAsync(2900);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(200);
    await expect(result).resolves.toBe('Quercus alba');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
