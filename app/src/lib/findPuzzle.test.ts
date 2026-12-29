import { afterEach, expect, it, vi } from 'vitest';
import type { Found } from './puzzle';
import { pickDeal, PUZZLE_TRIES } from './puzzle';
import { findPuzzle } from './findPuzzle';
import { buildIndexes } from '../data';
import { basePack } from '../test/realData';
import { puzzleIn, puzzleParts } from './decks';

const deal = (n: number, isGood: boolean, best = 70) => ({ deal: n, isGood, goal: { best, end: { wished: true }, stars: [] } }) as unknown as Found;

it('waits for the deals before a good one, whichever worker ends first', () => {
  expect(pickDeal([undefined, deal(1, true)])).toBeUndefined();
  expect(pickDeal([deal(0, false), deal(1, true)])?.deal).toBe(1);
  expect(pickDeal([deal(0, true), deal(1, true)])?.deal).toBe(0);
  expect(pickDeal([null])).toBeNull();
});

it('settles for the best deal when none is good', () => {
  expect(pickDeal(Array.from({ length: PUZZLE_TRIES }, (_, n) => deal(n, false, n === 5 ? 90 : 70)))?.deal).toBe(5);
});

afterEach(() => vi.unstubAllGlobals());

it('does the work in the page when workers cannot start, once', () => {
  const made: { onerror?: () => void; terminate: () => void; postMessage: () => void }[] = [];
  vi.stubGlobal('navigator', { hardwareConcurrency: 4 });
  vi.stubGlobal('Worker', class { terminate = vi.fn(); postMessage = vi.fn(); constructor() { made.push(this); } });
  const onFound = vi.fn();
  const { decks, species, symbiosis } = buildIndexes([basePack]);
  const deck = decks.find(d => d.id === 'pennypack')!;
  findPuzzle(puzzleParts(deck, species, symbiosis, '2026-11-01'), onFound);
  expect(made).toHaveLength(3);
  made.forEach(w => w.onerror!());
  expect(onFound).toHaveBeenCalledExactlyOnceWith(puzzleIn(deck, species, symbiosis, '2026-11-01'));
});
