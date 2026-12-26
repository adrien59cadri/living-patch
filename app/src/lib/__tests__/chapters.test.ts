import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { goalsNow } from '../chapters';
import { longGameIn, wildGameIn } from '../decks';
import { CREW_COST, NEW_WISH_COST, canDo, hasGround, isAtHome, isOver, isWet, play, priceOf, replay, startGame, unmetNeeds } from '../game';
import type { Board, GameState, Move } from '../game';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const boards = decks.flatMap(d => ['a', 'b', 'c', 'd'].map(seed => longGameIn(d, species, symbiosis, seed)!));
const end: Move = { type: 'end' };

/** Everything dealt by this chapter, all of it living here, and a calm turn or more behind it */
function everythingIn(board: Board, state: GameState): GameState {
  const patch = [...new Set([...board.start, ...state.patch])];
  const pile = [...state.row, ...state.deck];
  for (let grew = true; grew;) {
    const more = pile.filter(id => !patch.includes(id) && hasGround(board, state, id) && unmetNeeds(board, patch, id).length === 0);
    patch.push(...more);
    grew = more.length > 0;
  }
  return {
    ...state, patch, row: [], deck: pile.filter(id => !patch.includes(id)), herd: 0, cover: {}, regrowing: {}, turn: state.turn + 10, effort: 100,
    count: Object.fromEntries(patch.map(id => [id, 6])), long: { ...state.long!, strikes: 999 },
  };
}

describe('chapters with goals', () => {
  it.each(boards.map(b => [`${b.setting.id} ${b.seed}`, b] as const))('can all be met, and lead on to an open end: %s', (_, board) => {
    // No invader for now, as this is about what was dealt
    const calm: Board = { ...board, invaders: [] };
    let state = startGame(calm);
    for (const chapter of [1, 2]) {
      expect(state.long!.chapter).toBe(chapter);
      expect(goalsNow(calm, state)).toHaveLength(3);
      expect(goalsNow(calm, state).every(g => g.met)).toBe(false);
      let full = everythingIn(calm, state);
      if (canDo(calm, full, { type: 'pond' })) full = everythingIn(calm, play(calm, full, { type: 'pond' }));
      const done = play(calm, full, end);
      expect(goalsNow(calm, done).filter(g => !g.met).map(g => g.text)).toEqual([]);
      expect(isOver(done)).toBe(true);
      expect(play(calm, done, end)).toBe(done);
      state = play(calm, done, { type: 'goOn' });
      expect(isOver(state)).toBe(false);
    }
    expect(goalsNow(calm, state)).toEqual([]);
    expect(isOver(play(calm, state, end))).toBe(false);
  });

  it('hold species back until their chapter, and never ask an animal to live on what is not dealt yet', () => {
    for (const board of boards) {
      const [, second, open] = board.chapters!;
      const early = [...board.start, ...board.deck];
      const later = [...second.brings, ...open.brings];
      expect(later.length).toBeGreaterThan(5);
      expect(later.filter(id => early.includes(id))).toEqual([]);
      const reach = [...early];
      for (const id of early) for (const need of board.needs.get(id) ?? []) expect(need.providers.some(p => reach.includes(p)), id).toBe(true);
      // What runs wild has something to hunt it from the start
      for (const id of early.filter(id => board.speciesById.get(id)!.outbreaks && board.hunters.has(id))) {
        expect(board.hunters.get(id)!.some(h => early.includes(h)), `${id} in ${board.seed}`).toBe(true);
      }
    }
  });

  it('keep the bigger actions for the second chapter', () => {
    const board = boards.find(b => b.setting.id === 'woods' || b.setting.id === 'creek')!;
    const start = { ...startGame(board), effort: 100, herd: 4 };
    const big: Move[] = [{ type: 'hunt' }, { type: 'crew' }, { type: 'pond' }, { type: 'dam' }];
    expect(big.map(m => priceOf(board, start, m))).toEqual([null, null, null, null]);
    const second = { ...start, long: { ...start.long!, chapter: 2, wentOn: true } };
    expect(big.every(m => canDo(board, second, m))).toBe(true);
    const water = (state: GameState) => goalsNow(board, state).find(g => g.text === 'Water on the land')!.met;
    expect(water(second)).toBe(false);
    const dammed = play(board, second, { type: 'dam' });
    expect(isWet(dammed)).toBe(true);
    expect(water(dammed)).toBe(true);
  });

  it('are not in games begun before them, nor where animals come by themselves', () => {
    for (const board of [longGameIn(decks[0], species, symbiosis, 'a', 6)!, wildGameIn(decks[0], species, symbiosis, 'a')!]) {
      const state = startGame(board);
      expect(board.chapters).toBeUndefined();
      expect(state.long!.chapter).toBeUndefined();
      expect(goalsNow(board, state)).toEqual([]);
      expect(priceOf(board, state, { type: 'hunt' })).not.toBeNull();
      expect(priceOf(board, state, { type: 'crew' })).toBeNull();
    }
  });
});

describe('trained volunteers', () => {
  it('pull out an invasive plant once it has been here for a turn, and leave pests alone', () => {
    const board = boards[0];
    const start = startGame(board);
    const weed = board.invaders.find(i => !i.pest)!.species.id;
    const state: GameState = { ...start, turn: 20, effort: CREW_COST, cover: { [weed]: 1 }, long: { ...start.long!, chapter: 2, strikes: 999 } };
    const trained = play(board, state, { type: 'crew' });
    expect(trained.effort).toBe(0);
    expect(priceOf(board, trained, { type: 'crew' })).toBeNull();
    expect(play(board, state, end).cover[weed]).toBe(2);
    const after = play(board, trained, end);
    expect(after.cover[weed]).toBeUndefined();
    // It can come back, as when the player pulls it out
    expect(after.regrowing[weed]).toBeDefined();
  });
});

describe('the wish of a long game', () => {
  it('is never for an animal that this land does not suit', () => {
    for (const board of boards) {
      const state = startGame(board);
      const { wish } = state.long!;
      if (wish.kind === 'bring') expect(isAtHome(board, state, wish.id), `${wish.id} in ${board.seed}`).toBe(true);
    }
  });

  it('can be changed for a price, and the game can still be played again', () => {
    const board = boards[0];
    const start = startGame(board);
    const other = play(board, start, { type: 'wish' });
    expect(other.effort).toBe(start.effort - NEW_WISH_COST);
    expect(other.long!.wish).not.toEqual(start.long!.wish);
    expect(other.long!.wishes).toBe(0);
    expect(replay(board, [{ type: 'wish' }])).toEqual(other);
    const old = longGameIn(decks[0], species, symbiosis, 'a', 6)!;
    expect(priceOf(old, startGame(old), { type: 'wish' })).toBeNull();
  });
});
