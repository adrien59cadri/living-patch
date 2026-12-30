import { beforeEach, expect, it, vi } from 'vitest';
import { freshStart, hasStoredLong, keepUnreplayable, openedStreams, readLong, saveLong, saveOpen, readOpen } from '../gameStorage';
import { LONG_RULES, OLDEST_RULES } from '../rules';
import { replayGame } from '../replayGame';
import { inspectRegion } from '../mapCode';

const long = 'living-patch-game-long-v1';
const world = 'living-patch-game-world-v1';
const campaign = 'living-patch-game-campaign-v1';
const current = { seed: 'long-b', rules: LONG_RULES, moves: [] };
const old = { ...current, rules: OLDEST_RULES - 1 };
const snapshot = () => JSON.stringify(localStorage);
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(long, JSON.stringify({ meadow: { game: old, best: 4 }, tinicum: { game: current }, 'meadow/wild': { game: { moves: [] } } }));
  localStorage.setItem(world, '{"level":"hard","played":["meadow"]}');
  localStorage.setItem(campaign, JSON.stringify({ id: 'test', games: { meadow: old } }));
});

it('keeps every supported save, daily progress, preferences, scores and unrelated keys', () => {
  const untouched = ['game-progress-v14', 'game-v14', 'game-mode', 'preferences', 'life-list-v1', 'records-v1', 'unrelated'];
  for (const name of untouched) localStorage.setItem('living-patch-' + name, name);
  expect(freshStart()).toBe(true);
  expect(JSON.parse(localStorage.getItem(long)!)).toEqual({ meadow: { best: 4 }, tinicum: { game: current } });
  expect(readLong('tinicum')).toEqual(current);
  for (const name of untouched) expect(localStorage.getItem('living-patch-' + name)).toBe(name);
  const map = { region: 'france', places: ['elorn'] };
  saveOpen(map, ['elorn']);
  saveLong('elorn/wild', current);
  const before = snapshot();
  expect(freshStart()).toBe(false);
  expect(snapshot()).toBe(before);
  expect(readOpen(map)).toEqual(['elorn']);
});

it.each(['getItem', 'setItem'] as const)('rolls back a failed %s and can retry', method => {
  const before = snapshot();
  const original = localStorage[method];
  const spy = vi.spyOn(localStorage, method).mockImplementation(function (this: Storage, key: string, value?: string) {
    if (key === world) throw new Error('Storage unavailable');
    return Reflect.apply(original, this, [key, value]);
  });
  try { expect(freshStart()).toBe(false); } finally { spy.mockRestore(); }
  expect(snapshot()).toBe(before);
  expect(freshStart()).toBe(true);
});

it('leaves malformed storage untouched and explains unsupported codes', () => {
  localStorage.setItem(campaign, '{');
  const before = snapshot();
  expect(freshStart()).toBe(false);
  expect(snapshot()).toBe(before);
  const data = { species: [], symbiosis: [], decks: [], paths: [] };
  expect(replayGame('meadow/day/2026-11-01/1/e', data).error).toMatch(/older version/);
  expect(replayGame('meadow/wild/long-a/23/e', data).error).toMatch(/older version/);
  expect(replayGame('Replay code: {"place":"meadow","mode":"long","seed":"long-a","moves":[]}', data).error).toMatch(/older version/);
  expect(() => inspectRegion('LPMap1 {}', [], data)).toThrow(/older version/);
});

it('recognizes an unsupported saved slot and keeps exact copies without replacing it', () => {
  const before = localStorage.getItem(long);
  expect(readLong('meadow')).toBeNull();
  expect(hasStoredLong('meadow')).toBe(true);
  expect(hasStoredLong('missing')).toBe(false);
  keepUnreplayable('long');
  keepUnreplayable('long');
  expect(localStorage.getItem(long)).toBe(before);
  expect(localStorage.getItem(`${long}-recovery-1`)).toBe(before);
  expect(localStorage.getItem(`${long}-recovery-2`)).toBe(before);
});

it('does not replace a save when a recovery copy cannot be written', () => {
  const before = localStorage.getItem(long);
  const spy = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('Storage full'); });
  try { expect(() => keepUnreplayable('long')).toThrow('Storage full'); } finally { spy.mockRestore(); }
  expect(localStorage.getItem(long)).toBe(before);
});

it('does not replace an unreadable collection of long-game slots', () => {
  localStorage.setItem(long, '{');
  expect(hasStoredLong('meadow')).toBe(true);
  expect(() => keepUnreplayable('long')).toThrow();
  expect(localStorage.getItem(long)).toBe('{');
});

it('does not use malformed moves from a world save as map progress', () => {
  localStorage.setItem(long, JSON.stringify({ 'meadow/wild': { game: { ...current, moves: [null] } } }));
  expect(readLong('meadow/wild')).toBeNull();
  expect(hasStoredLong('meadow/wild')).toBe(true);
  expect(openedStreams()).toEqual([]);
});
