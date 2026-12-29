import { gzipSync } from 'node:zlib';

const MAX_PACK_GZIP_BYTES = 400_000;

export function measurePackSize(id: string, json: string) {
  const bytes = gzipSync(json).byteLength;
  const warning = bytes > MAX_PACK_GZIP_BYTES
    ? `${id} exceeds ${MAX_PACK_GZIP_BYTES / 1000} KB gzip. First consider moving source quotes out of the pack; the game reads some quotes, so this needs separate work.`
    : undefined;
  return { bytes, warning };
}
