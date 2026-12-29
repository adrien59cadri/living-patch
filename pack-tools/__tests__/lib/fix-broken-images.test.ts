import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkUrl, imageToSave } from '../../cli/fix-broken-images.js';
import { RequestClient } from '../../lib/request.js';

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);
beforeEach(() => fetchMock.mockReset());

describe('checking an existing image', () => {
  it('only treats a confirmed missing image as broken', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));
    await expect(checkUrl('https://example.org/photo.jpg')).resolves.toEqual({ status: 'missing' });
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 429 }));
    await expect(checkUrl('https://example.org/photo.jpg', new RequestClient({ attempts: 1 })))
      .resolves.toEqual({ status: 'unavailable', reason: 'example.org answered 429 after 1 tries' });
    fetchMock.mockRejectedValueOnce(new Error('timeout'));
    await expect(checkUrl('https://example.org/photo.jpg')).resolves.toEqual({ status: 'unavailable', reason: 'timeout' });
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 200 }));
    await expect(checkUrl('https://example.org/photo.jpg')).resolves.toEqual({ status: 'found' });
  });

  it('keeps the source page when saving a replacement', () => {
    const image = { url: 'https://example.org/photo.jpg', author: 'A', source_url: 'https://example.org/page' };
    expect(imageToSave(image)).toEqual(image);
  });
});
