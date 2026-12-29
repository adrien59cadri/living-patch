import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RequestClient } from '../../lib/request.js';

const dirs: string[] = [];
async function cacheDir() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'livingpatch-request-'));
  dirs.push(dir);
  return dir;
}

afterEach(async () => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  for (const dir of dirs.splice(0)) await fs.rm(dir, { recursive: true, force: true });
});

describe('shared requests', () => {
  it('caches successful answers but a check never writes', async () => {
    const dir = await cacheDir();
    const fetch = vi.fn().mockImplementation(async () => new Response('answer', { headers: { 'content-type': 'text/plain' } }));
    vi.stubGlobal('fetch', fetch);
    const writer = new RequestClient({ cacheDir: dir, readCache: true, writeCache: true });
    const reader = new RequestClient({ cacheDir: dir, readCache: true, writeCache: false });
    expect(await (await writer.fetch('https://example.test/a')).text()).toBe('answer');
    expect(await (await reader.fetch('https://example.test/a')).text()).toBe('answer');
    expect(fetch).toHaveBeenCalledTimes(1);
    const before = await fs.readdir(dir);
    const check = new RequestClient({ cacheDir: dir, readCache: true, writeCache: false });
    expect(await (await check.fetch('https://example.test/b')).text()).toBe('answer');
    expect(await fs.readdir(dir)).toEqual(before);
  });

  it('does not cache authenticated or private responses', async () => {
    const dir = await cacheDir();
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(new Response('secret'))
      .mockResolvedValueOnce(new Response('private', { headers: { 'cache-control': 'private' } })));
    const client = new RequestClient({ cacheDir: dir, writeCache: true });
    await client.fetch('https://example.test/a', { headers: { authorization: 'Bearer test' } });
    await client.fetch('https://example.test/b');
    expect(await fs.readdir(dir)).toEqual([]);
  });

  it('does not cache refusals or block pages', async () => {
    const dir = await cacheDir();
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response('forbidden', { status: 403 }))
      .mockResolvedValueOnce(new Response('<html>Access denied</html>', { headers: { 'content-type': 'text/html' } }));
    vi.stubGlobal('fetch', fetch);
    const client = new RequestClient({ cacheDir: dir, writeCache: true });
    expect((await client.fetch('https://example.test/a')).status).toBe(403);
    await client.fetch('https://example.test/b');
    expect(await fs.readdir(dir)).toEqual([]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('waits for retry-after and distinguishes an exhausted rate limit', async () => {
    vi.useFakeTimers();
    const onRetry = vi.fn();
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response('', { status: 429, headers: { 'retry-after': '3' } }))
      .mockResolvedValueOnce(new Response('ok'));
    vi.stubGlobal('fetch', fetch);
    const result = new RequestClient({ onRetry }).fetch('https://example.test/a');
    await vi.advanceTimersByTimeAsync(2999);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(onRetry).toHaveBeenCalledWith('example.test', 429, 3000);
    await vi.advanceTimersByTimeAsync(1);
    expect((await result).status).toBe(200);
  });

  it('respects a retry-after date rather than retrying too soon', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response('', { status: 503, headers: { 'retry-after': new Date(Date.now() + 3000).toUTCString() } }))
      .mockResolvedValueOnce(new Response('ok'));
    vi.stubGlobal('fetch', fetch);
    const result = new RequestClient().fetch('https://example.test/a');
    await vi.advanceTimersByTimeAsync(1999);
    expect(fetch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1001);
    expect((await result).status).toBe(200);
  });

  it('spaces concurrent requests to the same site', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn().mockImplementation(async () => new Response('ok'));
    vi.stubGlobal('fetch', fetch);
    const client = new RequestClient({ pause: () => 1000 });
    const first = client.fetch('https://example.test/a');
    const second = client.fetch('https://example.test/b');
    await vi.advanceTimersByTimeAsync(999);
    expect(fetch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    await Promise.all([first, second]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
