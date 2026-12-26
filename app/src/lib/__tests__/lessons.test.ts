import { describe, expect, it } from 'vitest';
import { LESSONS } from '../lessons';
import { SETBACKS } from '../setbacks';

describe('lessons', () => {
  it('cover every setback, and say what is real, what is not and where it comes from', () => {
    for (const id of Object.keys(SETBACKS)) expect(LESSONS).toHaveProperty(id);
    for (const [id, { real, game, sources }] of Object.entries(LESSONS)) {
      expect(real.length, id).toBeGreaterThan(0);
      expect(game.length, id).toBeGreaterThan(20);
      // How a food chain works is general knowledge; its links have sources of their own
      if (id !== 'foodweb') expect(sources.length, id).toBeGreaterThan(0);
      for (const { url } of sources) expect(new URL(url).protocol).toBe('https:');
    }
  });
});
