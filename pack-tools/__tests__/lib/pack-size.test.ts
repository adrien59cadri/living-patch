import { describe, expect, it } from 'vitest';
import { measurePackSize } from '../../lib/pack-size.js';

describe('pack gzip size', () => {
  it('does not warn for a small pack', () => {
    const result = measurePackSize('small', JSON.stringify({ data: 'plants' }));
    expect(result.bytes).toBeLessThan(400_000);
    expect(result.warning).toBeUndefined();
  });

  it('warns without failing for a pack above 400 KB compressed', () => {
    let value = 123456789;
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const content = Array.from({ length: 550_000 }, () => {
      value ^= value << 13;
      value ^= value >>> 17;
      value ^= value << 5;
      return alphabet[(value >>> 0) % alphabet.length];
    }).join('');
    const result = measurePackSize('large', JSON.stringify({ data: content }));
    expect(result.bytes).toBeGreaterThan(400_000);
    expect(result.warning).toContain('large exceeds 400 KB gzip');
    expect(result.warning).toContain('moving source quotes out of the pack');
  });
});
