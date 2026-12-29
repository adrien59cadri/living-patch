import fs from 'fs';
import { afterEach, expect, it, vi } from 'vitest';
import { read } from '../../cli/check-online.js';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('does not write the page cache in check mode', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<p>Species and habitat. </p>'.repeat(30))));
  const write = vi.spyOn(fs, 'writeFileSync');
  const mkdir = vi.spyOn(fs, 'mkdirSync');

  await expect(read('https://example.org/source', { fresh: true, checkMode: true })).resolves.toMatchObject({ asked: true });
  expect(write).not.toHaveBeenCalled();
  expect(mkdir).not.toHaveBeenCalled();
});
