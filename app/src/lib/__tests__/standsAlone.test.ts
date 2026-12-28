import { beforeEach, describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../decks';
import { LONG_RULES, isPlant, priceOf, startGame } from '../game';
import type { Board, GameState, Move } from '../game';
import { ALONE_SINCE, playedPlaces, saveLong } from '../gameStorage';
import { patchesOf } from '../patches';
import { learnedIn } from '../tree';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const creek = decks.find(d => d.id === 'pennypack')!;
const read = (games: Record<string, object>) => (shelf: string) => (games[shelf] as never) ?? null;

/** A patch in chapter 3 that could do all there is to do for the map */
function grown(board: Board): GameState {
  const start = startGame(board);
  const all = creek.species.filter(id => board.speciesById.has(id) && !board.speciesById.get(id)!.status);
  return { ...start, effort: 200, patch: all, count: Object.fromEntries(all.map(id => [id, 8])), long: { ...start.long!, chapter: 3, wentOn: true, hasNursery: true } };
}
function forTheMap(board: Board): string[] {
  const state = grown(board);
  const plant = state.patch.find(id => isPlant(board.speciesById.get(id)!))!;
  const moves: Move[] = [{ type: 'seed', id: plant }, { type: 'share' }, { type: 'open', id: 'tinicum' }, { type: 'ladder', id: 'backyard_wood' }, { type: 'corridor', id: 'meadow' }];
  return moves.filter(m => priceOf(board, state, m) !== null).map(m => m.type);
}
const ALL = ['seed', 'share', 'open', 'ladder', 'corridor'];

describe('a long game with cards', () => {
  beforeEach(() => localStorage.clear());

  it('can do nothing for the map, and teaches nothing for it', () => {
    const board = longGameIn(creek, species, symbiosis, 'a')!;
    expect(forTheMap(board)).toEqual([]);
    expect(learnedIn(board, grown(board))).toEqual([]);
  });

  it('goes on as it was when it began before, and so does Let them come', () => {
    const before = longGameIn(creek, species, symbiosis, 'a', ALONE_SINCE - 1)!;
    const wild = wildGameIn(creek, species, symbiosis, 'a')!;
    for (const board of [before, wild]) {
      expect(forTheMap(board)).toEqual(ALL);
      expect(learnedIn(board, grown(board)).length).toBeGreaterThan(0);
    }
  });

  it('is dealt the same cards as before', () => {
    for (const build of [longGameIn, wildGameIn]) for (const seed of ['a', 'b', 'c']) {
      const [old, now] = [ALONE_SINCE - 1, ALONE_SINCE].map(rules => build(creek, species, symbiosis, seed, rules)!);
      expect(now.deck).toEqual(old.deck);
      expect(startGame(now)).toEqual(startGame(old));
    }
  });

  it('is no neighbor on the map, unless it began before', () => {
    const at = (rules: number) => patchesOf(creek, { species, symbiosis }, read({ pennypack: { seed: 'a', moves: [], rules } }), true).length;
    expect([at(ALONE_SINCE), at(ALONE_SINCE - 1)]).toEqual([0, 1]);
    expect(patchesOf(creek, { species, symbiosis }, read({ 'pennypack/wild': { seed: 'a', moves: [], rules: LONG_RULES } }))).toHaveLength(1);
  });

  it('does not count as having played a place', () => {
    const moves: Move[] = [{ type: 'end' }];
    saveLong('pennypack', { seed: 'a', moves, rules: LONG_RULES });
    saveLong('pennypack', { seed: 'b', moves: [], rules: LONG_RULES });
    expect(playedPlaces()).toEqual([]);
    saveLong('meadow', { seed: 'a', moves, rules: ALONE_SINCE - 1 });
    saveLong('tinicum/wild', { seed: 'a', moves, rules: LONG_RULES });
    expect(playedPlaces().sort()).toEqual(['meadow', 'tinicum']);
  });
});
