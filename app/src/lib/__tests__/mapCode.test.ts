import { beforeEach, expect, it, vi } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { readLong, replaceRegion, saveLong } from '../gameStorage';
import { copyRegion, inspectRegion, scopeOf } from '../mapCode';

const data = buildIndexes([basePack]);
const here = data.decks;
const scope = scopeOf(here);
const world = 'living-patch-game-world-v1';
const game = { seed: 'long-abcde', rules: 17, moves: [{ type: 'end' as const }] };
beforeEach(() => {
  localStorage.clear();
  saveLong('meadow/wild', game);
  saveLong('tinicum/wild', game);
});

it('keeps only this region, preserving old rules, history, records and other saves', () => {
  saveLong('elorn/wild', game);
  saveLong('meadow', game);
  localStorage.setItem(world, JSON.stringify({ played: ['elorn', 'tinicum'], opened: ['backyard_wood'], 'learned:northeast_pa': ['fish'], 'open:france': ['elorn'] }));
  const code = copyRegion(here, data);
  expect(code).not.toContain('elorn');
  const { save } = inspectRegion(code, here, data);
  expect(save.learned).toEqual(['fish']);
  expect(save.opened).toEqual(['backyard_wood']);
  expect(save.games.meadow).toEqual(game);
  const undo = replaceRegion(scope, { ...save, games: {} });
  expect(readLong('meadow/wild')).toBeNull();
  expect(readLong('meadow')).toEqual(game);
  expect(readLong('elorn/wild')).toEqual(game);
  expect(JSON.parse(localStorage.getItem(world)!)).toMatchObject({ 'open:france': ['elorn'] });
  undo();
  expect(copyRegion(here, data)).toEqual(code);
});

it('rejects bad history, a bad second game, wrong pack, version and excessive input without writing', () => {
  const code = copyRegion(here, data);
  const before = localStorage.getItem("living-patch-game-long-v1");
  for (const broken of [code.replace('LPMap1', 'LPMap0'), code.replace('"region":"northeast_pa"', '"region":"france"'),
    code.replace('"open":[]', '"open":["bogus"]').replace('"meadow"', '"bogus"'), code.replace('tinicum/wild', 'tinicum/long'),
    code.replace('/17/e', '/17/e3001'), code.slice(0, -1), 'x'.repeat(100001)]) {
    expect(() => inspectRegion(broken, here, data)).toThrow();
    expect(localStorage.getItem("living-patch-game-long-v1")).toBe(before);
  }
});

it('rolls back if the second write fails', () => {
  const { save } = inspectRegion(copyRegion(here, data), here, data);
  const before = localStorage.getItem("living-patch-game-long-v1");
  const write = localStorage.setItem;
  const spy = vi.spyOn(localStorage, 'setItem').mockImplementationOnce(function (this: Storage, key, value) {
    write.call(this, key, value);
  }).mockImplementationOnce(() => { throw new Error('full'); });
  try { expect(() => replaceRegion(scope, { ...save, games: {} })).toThrow(/storage/); }
  finally { spy.mockRestore(); }
  expect(localStorage.getItem("living-patch-game-long-v1")).toBe(before);
});

// Saved before the rest of the region was available. Keep this literal across versions.
const v1 = 'LPMap1 {"region":"northeast_pa","places":["meadow"],"opened":[],"ladders":[],"corridors":[],"played":[],"learned":[],"open":[],"level":"usual","games":["meadow/wild/long-abcde/17/e"]}';

it('loads a smaller v1 map and clears any local patch added since, until undo', () => {
  const { save } = inspectRegion(v1, here, data);
  const undo = replaceRegion(scope, save);
  expect(readLong('meadow/wild')).toEqual(game);
  expect(readLong('tinicum/wild')).toBeNull();
  undo();
  expect(readLong('tinicum/wild')).toEqual(game);
  for (const bad of [v1.replace('["meadow"]', '[]'), v1.replace('meadow/wild', 'tinicum/wild'),
    v1.replace('"played":[]', '"played":["tinicum"]'), v1.replace('"open":[]', '"open":["tinicum"]')]) {
    expect(() => inspectRegion(bad, here, data)).toThrow();
  }
});
