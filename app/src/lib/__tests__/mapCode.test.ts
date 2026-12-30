import { beforeEach, expect, it, vi } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { readLong, replaceRegion, saveLong, storedWorldPlaces } from '../gameStorage';
import { copyRegion, inspectRegion, scopeOf } from '../mapCode';
import { choose } from '../../../sim/audit/bot';
import { wildGameIn } from '../decks';
import { play, startGame } from '../game';
import { isOver } from '../ground';
import { priceOf } from '../prices';
import { seededRandom } from '../random';
import { replayGame } from '../replayGame';
import { stateAt } from '../timeline';
import { restartLong, restartWorld, openedStreams } from '../gameStorage';
import type { Move } from '../board';

const data = buildIndexes([basePack]);
const here = data.decks;
const scope = scopeOf(here);
const world = 'living-patch-game-world-v1';
const game = { seed: 'long-abcde', rules: 24, moves: [{ type: 'end' as const }] };
beforeEach(() => {
  localStorage.clear();
  saveLong('meadow/wild', game);
  saveLong('tinicum/wild', game);
});

it('keeps only this region, preserving rules, history, records and other saves', () => {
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

it('warns about an unsupported world save rather than omitting it from a copied map', () => {
  const key = 'living-patch-game-long-v1';
  const original = JSON.stringify({ 'meadow/wild': { game: { ...game, rules: 23 } } });
  localStorage.setItem(key, original);
  expect(storedWorldPlaces()).toContain('meadow');
  expect(() => copyRegion(here, data)).toThrow(/Cannot replay.*saved game has been kept/);
  expect(localStorage.getItem(key)).toBe(original);
});

it('keeps unreadable collections unchanged when restarting or replacing a region', () => {
  const long = 'living-patch-game-long-v1';
  const { save } = inspectRegion(copyRegion(here, data), here, data);
  for (const [key, broken] of [[long, '{'], [long, '[]'], [world, 'null'], [world, '{"opened":"broken"}']]) {
    const beforeLong = localStorage.getItem(long);
    const beforeWorld = localStorage.getItem(world);
    localStorage.setItem(key, broken);
    const unchanged = [localStorage.getItem(long), localStorage.getItem(world)];
    expect(() => restartWorld(scope)).toThrow(/kept unchanged/);
    expect(() => restartWorld()).toThrow(/kept unchanged/);
    expect(() => replaceRegion(scope, save)).toThrow(/kept unchanged/);
    expect([localStorage.getItem(long), localStorage.getItem(world)]).toEqual(unchanged);
    if (beforeLong === null) localStorage.removeItem(long); else localStorage.setItem(long, beforeLong);
    if (beforeWorld === null) localStorage.removeItem(world); else localStorage.setItem(world, beforeWorld);
  }
});

it('preserves unreadable regional history on restart and import', () => {
  const long = 'living-patch-game-long-v1';
  const { save } = inspectRegion(copyRegion(here, data), here, data);
  for (const field of [`open:${scope.region}`, `learned:${scope.region}`]) {
    for (const invalid of ['broken', { id: 'broken' }, [1]]) {
      localStorage.setItem(world, JSON.stringify({ [field]: invalid }));
      const before = [localStorage.getItem(long), localStorage.getItem(world)];
      expect(() => restartWorld(scope)).toThrow(/kept unchanged/);
      expect(() => restartWorld()).toThrow(/kept unchanged/);
      expect(() => replaceRegion(scope, save)).toThrow(/kept unchanged/);
      expect([localStorage.getItem(long), localStorage.getItem(world)]).toEqual(before);
    }
  }
});

it('preserves another region’s unreadable history during scoped operations', () => {
  const { save } = inspectRegion(copyRegion(here, data), here, data);
  for (const action of [() => restartWorld(scope), () => replaceRegion(scope, save)]) {
    localStorage.setItem(world, JSON.stringify({ 'open:other': 'broken' }));
    const before = localStorage.getItem(world);
    expect(() => restartWorld()).toThrow(/kept unchanged/);
    expect(localStorage.getItem(world)).toBe(before);
    action();
    expect(JSON.parse(localStorage.getItem(world)!)).toMatchObject({ 'open:other': 'broken' });
  }
});

it('rejects bad history, a bad second game, wrong pack, version and excessive input without writing', () => {
  const code = copyRegion(here, data);
  const before = localStorage.getItem("living-patch-game-long-v1");
  for (const broken of [code.replace('LPMap2', 'LPMap0'), code.replace('"region":"northeast_pa"', '"region":"france"'),
    code.replace('"open":[]', '"open":["bogus"]').replace('"meadow"', '"bogus"'), code.replace('tinicum/wild', 'tinicum/long'),
    code.replace('/24/e', '/24/e3001'), code.slice(0, -1), 'x'.repeat(100001)]) {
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
const v2 = 'LPMap2 {"region":"northeast_pa","places":["meadow"],"opened":[],"ladders":[],"corridors":[],"played":[],"learned":[],"open":[],"level":"usual","games":["meadow/wild/long-abcde/24/e"]}';

it('loads a smaller v2 map and clears any local patch added since, until undo', () => {
  const { save } = inspectRegion(v2, here, data);
  const undo = replaceRegion(scope, save);
  expect(readLong('meadow/wild')).toEqual(game);
  expect(readLong('tinicum/wild')).toBeNull();
  undo();
  expect(readLong('tinicum/wild')).toEqual(game);
  for (const bad of [v2.replace('["meadow"]', '[]'), v2.replace('meadow/wild', 'tinicum/wild'),
    v2.replace('"played":[]', '"played":["tinicum"]'), v2.replace('"open":[]', '"open":["tinicum"]')]) {
    expect(() => inspectRegion(bad, here, data)).toThrow();
  }
});

it('keeps old opened and ladder passages through LPMap2 transfer in rules 24 and 25', () => {
  const fixture = 'pennypack/wild/long-p3001/24/eve3ve2hep0a3a2ea2a4a0a1ep1a1a1ea1a1a1a1ea1a1a1a2ea0a0e7gte5';
  for (const rules of [24, 25]) for (const type of ['open', 'ladder'] as const) {
    localStorage.clear();
    const result = replayGame(fixture.replace('/24/', `/${rules}/`), data);
    expect(result.code).toBeDefined();
    const { code, board, line } = result;
    if (!code || !board || !line) throw new Error('Historical fixture cannot be replayed');
    const move: Move = { type, id: 'tinicum' };
    const before = stateAt(line);
    const onward: Move[] = isOver(before) ? [{ type: 'goOn' }] : [];
    const ready = onward.length ? play(board, before, onward[0]) : before;
    expect(play(board, ready, move)).not.toBe(ready);
    saveLong('pennypack/wild', { seed: code.seed, rules, moves: [...code.moves, ...onward, move] });
    const copied = copyRegion(here, data);
    const { save } = inspectRegion(copied, here, data);
    expect(save.games.pennypack.moves.at(-1)).toEqual(move);
    const undo = replaceRegion(scope, save);
    expect(copyRegion(here, data)).toEqual(copied);
    undo();
  }
});

it('keeps the separate Darby opening across undo, reset and LPMap2 transfer', () => {
  localStorage.clear();
  const deck = here.find(d => d.id === 'tinicum')!;
  const board = wildGameIn(deck, data.species, data.symbiosis, 'long-p4', 26)!;
  const random = seededRandom('fish4');
  const moves: Move[] = [];
  let state = startGame(board);
  const opening: Move = { type: 'open', id: 'tinicum|darby_mill_dams' };
  while (state.turn < 60 && (isOver(state) || priceOf(board, state, opening) === null || state.effort < 25)) {
    const move = isOver(state) ? { type: 'goOn' as const } : choose(board, state, 'care', random);
    const next = play(board, state, move);
    expect(next).not.toBe(state);
    state = next;
    moves.push(move);
  }
  expect(priceOf(board, state, opening)).not.toBeNull();
  expect(state.effort).toBeGreaterThanOrEqual(25);
  saveLong('tinicum/wild', { seed: board.seed, rules: 26, moves: [...moves, opening] });
  expect(openedStreams()).toContain(opening.id);
  saveLong('tinicum/wild', { seed: board.seed, rules: 26, moves });
  expect(openedStreams()).not.toContain(opening.id);
  saveLong('tinicum/wild', { seed: board.seed, rules: 26, moves: [...moves, opening] });
  const copied = copyRegion(here, data);
  expect(inspectRegion(copied, here, data).save.games.tinicum.moves.at(-1)).toEqual(opening);
  restartLong('tinicum/wild');
  expect(openedStreams()).toContain(opening.id);
  const afterRestart = copyRegion(here, data);
  const saved = inspectRegion(afterRestart, here, data).save;
  expect(saved.opened).toContain(opening.id);
  restartWorld(scope);
  expect(openedStreams()).not.toContain(opening.id);
  const undo = replaceRegion(scope, saved);
  expect(openedStreams()).toContain(opening.id);
  undo();
  expect(openedStreams()).not.toContain(opening.id);
});
