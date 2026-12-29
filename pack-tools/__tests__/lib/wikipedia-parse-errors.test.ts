import { expect, it, vi } from 'vitest';

vi.mock('cheerio', () => ({ load: () => { throw new Error('parser failed'); } }));
import { extractConservationStatus, extractImageLink } from '../../lib/wikipedia-scraper.js';

it('does not turn a parser failure into a missing image or status', () => {
  expect(() => extractImageLink('<html></html>')).toThrow('parser failed');
  expect(() => extractConservationStatus('<html></html>')).toThrow('parser failed');
});
