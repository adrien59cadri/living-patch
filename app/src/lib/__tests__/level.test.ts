import { beforeEach, describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { codeIn, debugLogOf } from '../debugLog';
import { longGameIn, wildGameIn } from '../decks';
import { HERD_BREEDS_AT, appetiteOf, biteOf, breedsAt, play, startGame } from '../game';
import { newSeed, restartWorld, saveLong, worldLevel } from '../gameStorage';
import { LEVELS, LEVEL_IDS, levelOf } from '../level';
import { SLOW_DEER, isSlowSeed } from '../slow';

const { species, symbiosis, decks } = buildIndexes([basePack]);

describe('the difficulty of a long game', () => {
  it('is part of the seed, beside the pace and the start', () => {
    for (const level of LEVEL_IDS) for (const isSlow of [false, true]) {
      const seed = newSeed('flood', isSlow, level);
      expect(levelOf(seed)).toBe(level);
      expect(isSlowSeed(seed)).toBe(isSlow);
      expect(longGameIn(decks[0], species, symbiosis, seed)!.level).toBe(level === 'usual' ? undefined : level);
    }
    expect(newSeed()).toMatch(/^long-[a-z0-9]{1,5}$/);
    for (const seed of ['long-abcde', 'slow-abcde', '2026-12-28', 'long-abcde~flood']) expect(levelOf(seed)).toBe('usual');
  });

  it('changes how fast trouble comes, and nothing in the usual game', () => {
    const of = (seed: string, rules?: number) => wildGameIn(decks[0], species, symbiosis, seed, rules)!;
    expect(breedsAt(of('long-abcde'))).toBe(HERD_BREEDS_AT);
    expect(breedsAt(of('long-gentle-abcde'))).toBe(2 * HERD_BREEDS_AT);
    expect(breedsAt(of('long-hard-abcde'))).toBeCloseTo(HERD_BREEDS_AT / 1.5);
    // A hard game from before rules 22 keeps its deer and invaders
    const before = of('long-hard-abcde', 21);
    expect(breedsAt(before)).toBe(HERD_BREEDS_AT / 2);
    expect(before.invaders[1].arrives - before.invaders[0].arrives).toBe(4);
    // A slower game that was begun before rules 20 keeps its fast deer, or it would not play back
    expect(breedsAt(of('slow-abcde', 19))).toBe(HERD_BREEDS_AT);
    expect(breedsAt(of('slow-abcde'))).toBe(SLOW_DEER * HERD_BREEDS_AT);
    for (const level of LEVEL_IDS) {
      const { invaders } = of(newSeed(undefined, false, level));
      expect(invaders[1].arrives - invaders[0].arrives).toBe(LEVELS[level].invaderEvery);
      expect(invaders[0].every).toBe(invaders.length * LEVELS[level].invaderEvery);
    }
  });

  it('deals the same cards, land, trouble and wishes at every level', () => {
    for (const deck of decks) for (const build of [longGameIn, wildGameIn]) for (const pace of [false, true]) for (const letters of ['abcde', 'fghij']) {
      const deals = LEVEL_IDS.map(level => {
        const board = build(deck, species, symbiosis, newSeed(undefined, pace, level).replace(/[^-]+$/, letters))!;
        return { deck: board.deck, start: startGame(board), land: board.setting, setbacks: board.setbacks, chapters: board.chapters, invaders: board.invaders.map(i => [i.species.id, i.targets]) };
      });
      expect(deals[1]).toEqual(deals[0]);
      expect(deals[2]).toEqual(deals[0]);
    }
  });

  it('keeps the deal of a game begun before rules 22, and of every usual game', () => {
    const cards = (seed: string, rules: number) => longGameIn(decks[0], species, symbiosis, seed, rules)!.deck;
    expect(cards('long-abcde', 22)).toEqual(cards('long-abcde', 21));
    expect(cards('long-hard-abcde', 21)).not.toEqual(cards('long-abcde', 21));
  });

  it('is kept in the log', () => {
    const board = longGameIn(decks[0], species, symbiosis, 'long-hard-abcde')!;
    const code = { place: 'pennypack', mode: 'long' as const, seed: board.seed, rules: board.rules, moves: [{ type: 'end' as const }] };
    expect(levelOf(codeIn(debugLogOf(board, play(board, startGame(board), { type: 'end' }), code))!.seed)).toBe('hard');
  });
});

describe('the difficulty of the world', () => {
  beforeEach(() => localStorage.clear());
  const moves = [{ type: 'end' as const }];

  it('is that of its first patch, until the world is restarted', () => {
    expect(worldLevel()).toBeNull();
    saveLong('pennypack/wild', { seed: 'long-hard-abcde', moves: [] });
    expect(worldLevel()).toBeNull();
    saveLong('pennypack/wild', { seed: 'long-hard-abcde', moves });
    expect(worldLevel()).toBe('hard');
    saveLong('pennypack/wild', { seed: 'long-abcde', moves });
    expect(worldLevel()).toBe('hard');
    restartWorld({ region: 'northeast_pa', places: ['pennypack'] });
    expect(worldLevel()).toBe('hard');
    restartWorld();
    expect(worldLevel()).toBeNull();
  });

  it('comes from the patches of a world from before it was kept, and not from long games', () => {
    const old = (games: Record<string, string>) => localStorage.setItem('living-patch-game-long-v1', JSON.stringify(Object.fromEntries(Object.entries(games).map(([shelf, seed]) => [shelf, { game: { seed, moves } }]))));
    old({ pennypack: 'long-hard-abcde' });
    expect(worldLevel()).toBeNull();
    old({ 'pennypack/wild': 'long-gentle-abcde', 'meadow/wild': 'long-gentle-fghij' });
    expect(worldLevel()).toBe('gentle');
    old({ 'pennypack/wild': 'long-gentle-abcde', 'meadow/wild': 'long-fghij' });
    expect(worldLevel()).toBeNull();
    // The next one played decides
    saveLong('meadow/wild', { seed: 'long-fghij', moves: [...moves, ...moves] });
    expect(worldLevel()).toBe('usual');
  });
});

it('takes growth, capacity, arrivals and browsing pressure from the place', () => {
  const grazing = { start: 0, capacity: 3, births: 2, daily_births: 8, immigration: 2, thresholds: [1, 2], bite: 3 };
  const board = longGameIn({ ...decks[0], grazing }, species, symbiosis, 'long-p3001')!;
  expect(breedsAt({ ...board, isCalm: true })).toBe(8);
  expect(biteOf(board)).toBe(3);
  expect(appetiteOf(2, board)).toBe(2);
  const start = startGame(board);
  const end = (herd: number) => play(board, { ...start, herd }, { type: 'end' }).herd;
  expect([start.herd, end(0), end(2), end(3)]).toEqual([0, 1, 3, 3]);
  const closed = { ...board, grazing: { ...grazing, immigration: 0 } };
  expect(play(closed, start, { type: 'end' }).herd).toBe(0);
});
