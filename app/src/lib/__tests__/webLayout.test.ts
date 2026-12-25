import { describe, expect, it } from 'vitest';
import { COLUMNS, layoutWeb } from '../webLayout';

describe('layoutWeb', () => {
  it('puts plants at the bottom and hunters at the top', () => {
    const { spots, bands } = layoutWeb(['oak', 'vole', 'owl'], new Map([['oak', 0], ['vole', 1], ['owl', 2]]), 3);
    expect(bands.map(b => b.step)).toEqual([2, 1, 0]);
    expect(spots.get('owl')!.y).toBeLessThan(spots.get('vole')!.y);
    expect(spots.get('vole')!.y).toBeLessThan(spots.get('oak')!.y);
  });

  it('gives every species its own place inside the picture', () => {
    const ids = Array.from({ length: COLUMNS * 2 + 1 }, (_, i) => `p${i}`);
    const { spots, height } = layoutWeb(ids, new Map(ids.map(id => [id, 0])), 3);
    expect(new Set([...spots.values()].map(s => `${s.x},${s.y}`)).size).toBe(ids.length);
    for (const { x, y } of spots.values()) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(100);
      expect(y).toBeLessThan(height);
    }
  });
});
