import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, francePack } from '../../test/realData';
import { HANDS_OFF, goalsNow } from '../chapters';
import { OPEN } from '../growth';
import { GAPS } from '../light';
import { longGameIn, wildGameIn } from '../decks';
import { CREW_COST, NEW_WISH_COST, NURSERY_GROWS, canDo, countOf, eatenNext, hasGround, isAtHome, isOver, isWet, play, priceOf, replay, startGame, unmetNeeds } from '../game';
import type { Board, GameState, Move } from '../game';
import type { Deck } from '../../types';

const { species, symbiosis, decks } = buildIndexes([basePack, francePack]);
const seedsOf = (deck: Deck, seeds: string[]) => [...seeds, ...(deck.starts ?? []).flatMap(s => seeds.slice(0, 2).map(seed => `${seed}~${s.id}`))];
const boards = decks.flatMap(d => seedsOf(d, ['a', 'b', 'c', 'd']).map(seed => longGameIn(d, species, symbiosis, seed)!));
const wild = decks.flatMap(d => seedsOf(d, ['a', 'b']).map(seed => wildGameIn(d, species, symbiosis, seed)!));
const end: Move = { type: 'end' };

/** Everything dealt by this chapter, all of it living here, with calm turns, a setback withstood and helpers behind it */
function everythingIn(board: Board, state: GameState): GameState {
  // Let a damaged pond refill before asking whether the whole deal can live together.
  if (state.store && state.water !== undefined) {
    state = { ...state, water: 3, store: { ...state.store, stored: 4, crest: 4, leak: 0 } };
  }
  // In the wood, trees were taken out to let light in
  if (state.light !== undefined) state = { ...state, light: GAPS, opened: state.turn + 10 };
  // And in an overgrown field the shrubs were mown
  if (state.woody) state = { ...state, woody: OPEN };
  const patch = [...new Set([...board.start, ...state.patch])];
  const pile = [...state.row, ...state.deck];
  for (let grew = true; grew;) {
    const more = pile.filter(id => !patch.includes(id) && hasGround(board, state, id) && unmetNeeds(board, patch, id).length === 0);
    patch.push(...more);
    grew = more.length > 0;
  }
  return {
    ...state, patch, row: [], deck: pile.filter(id => !patch.includes(id)), herd: 0, cover: {}, regrowing: {}, turn: state.turn + 10, effort: 100,
    count: Object.fromEntries(patch.map(id => [id, 6])), isHunted: true, long: { ...state.long!, strikes: 999, hasCrew: true, weathered: state.long!.weathered + 1 },
  };
}

describe('chapters with goals', () => {
  it.each([...boards, ...wild].map(b => [`${b.setting.id} ${b.seed}${b.animalsCome ? ', animals come' : ''}`, b] as const))('can all be met, and lead on to an open end: %s', (_, board) => {
    // No invader for now, as this is about what was dealt
    const calm: Board = { ...board, invaders: [] };
    let state = startGame(calm);
    for (const chapter of [1, 2, 3, 4]) {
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
      const [, second, third] = board.chapters!;
      const early = [...board.start, ...board.deck];
      const later = [...second.brings, ...third.brings];
      expect(later.length).toBeGreaterThan(5);
      expect(later.filter(id => early.includes(id))).toEqual([]);
      const reach = [...early, ...board.comers ?? []];
      for (const id of early) for (const need of board.needs.get(id) ?? []) expect(need.providers.some(p => reach.includes(p)), id).toBe(true);
      // What runs wild has something to hunt it from the start
      for (const id of early.filter(id => board.speciesById.get(id)!.outbreaks && board.hunters.has(id))) {
        expect(board.hunters.get(id)!.some(h => early.includes(h)), `${id} in ${board.seed}`).toBe(true);
      }
    }
  });

  it('keep the bigger actions for the second chapter', () => {
    const board = longGameIn(decks.find(d => d.id === 'pennypack')!, species, symbiosis, 'a', 22)!;
    const start = { ...startGame(board), effort: 100, herd: 4 };
    const big: Move[] = [{ type: 'hunt' }, { type: 'crew' }, { type: 'pond' }, { type: 'dam' }];
    expect(big.map(m => priceOf(board, start, m))).toEqual([null, null, null, null]);
    const second = { ...start, long: { ...start.long!, chapter: 2, wentOn: true } };
    expect(big.every(m => canDo(board, second, m))).toBe(true);
    expect(isWet(play(board, second, { type: 'dam' }))).toBe(true);
  });

  it('ask for water on the land in games from before rules 19', () => {
    const board = longGameIn(decks[0], species, symbiosis, 'a', 18)!;
    const start = startGame(board);
    const second = { ...start, effort: 100, long: { ...start.long!, chapter: 2, wentOn: true } };
    const water = (state: GameState) => goalsNow(board, state).find(g => g.text === 'Water on the land')!.met;
    expect(water(second)).toBe(false);
    expect(water(play(board, second, { type: 'dam' }))).toBe(true);
  });

  it('do not count pulling weeds as help once trained volunteers would do it, from rules 14', () => {
    for (const [rules, turns] of [[14, 2], [13, 0]] as const) {
      const board = longGameIn(decks[0], species, symbiosis, 'a', rules)!;
      const start = startGame(board);
      const weed = board.invaders[0].species.id;
      const last: GameState = { ...start, effort: 50, herd: 0, long: { ...start.long!, chapter: 4, wentOn: true, began: 0, speciesBefore: 4, hasCrew: true } };
      const waited = play(board, last, end);
      const pulled = play(board, { ...waited, cover: { [weed]: 1 } }, { type: 'pull', id: weed });
      expect(goalsNow(board, play(board, pulled, end))[1].progress).toBe(`${turns} of ${rules === 14 ? HANDS_OFF : 10}`);
    }
  });

  it('count the turns without help from the last thing the player did', () => {
    const board = boards[0];
    const start = startGame(board);
    const last: GameState = { ...start, effort: 50, long: { ...start.long!, chapter: 4, wentOn: true, began: 0, speciesBefore: 4 } };
    const turns = (state: GameState) => goalsNow(board, state)[1].progress;
    const waited = play(board, play(board, last, end), end);
    expect(turns(waited)).toBe(`2 of ${HANDS_OFF}`);
    const helped = play(board, waited, { type: 'volunteer' });
    expect(turns(play(board, helped, end))).toBe(`0 of ${HANDS_OFF}`);
    expect(turns(play(board, play(board, helped, end), end))).toBe(`1 of ${HANDS_OFF}`);
  });

  it('offer a deer fence and a nursery from the third', () => {
    const board = boards[0];
    const start = { ...startGame(board), effort: 100, herd: 8 };
    const at = (chapter: number): GameState => ({ ...start, long: { ...start.long!, chapter, wentOn: true } });
    for (const type of ['deer_fence', 'nursery'] as const) expect([priceOf(board, at(2), { type }) === null, canDo(board, at(3), { type })]).toEqual([true, true]);
    expect(eatenNext(board, at(3)).length).toBeGreaterThan(0);
    expect(eatenNext(board, play(board, at(3), { type: 'deer_fence' }))).toEqual([]);
    const few = { ...at(3), herd: 0, count: { ...start.count, [board.start[0]]: 1 } };
    const grown = (state: GameState) => countOf(board, play(board, state, end), board.start[0]);
    expect(grown(play(board, few, { type: 'nursery' }))).toBe(grown(few) + NURSERY_GROWS);
  });

  it('end after the second in games begun with rules 7', () => {
    for (const d of decks) {
      const board = longGameIn(d, species, symbiosis, 'a', 7)!;
      expect(board.chapters!.map(c => c.goals.length)).toEqual([3, 3, 0]);
      expect(priceOf(board, { ...startGame(board), long: { ...startGame(board).long!, chapter: 3 } }, { type: 'nursery' })).toBeNull();
    }
  });

  it('are not in games begun before them', () => {
    for (const board of [longGameIn(decks[0], species, symbiosis, 'a', 6)!, wildGameIn(decks[0], species, symbiosis, 'a', 7)!]) {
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

it('can leave a place without a grazer in the care of volunteers alone', () => {
  const deck = { ...decks[0], grazer: undefined };
  const board = longGameIn(deck, species, symbiosis, 'long-hard-p3001')!;
  expect(board.deerBreedAt).toBeUndefined();
  expect(board.browsed.size).toBe(0);
  expect(JSON.stringify(board.chapters)).not.toMatch(/deer|herd|yearly hunt/i);
  let state = startGame(board);
  for (const chapter of [1, 2, 3, 4]) {
    expect(state.long!.chapter).toBe(chapter);
    let full = { ...everythingIn(board, state), isHunted: false };
    if (canDo(board, full, { type: 'pond' })) full = { ...everythingIn(board, play(board, full, { type: 'pond' })), isHunted: false };
    for (const type of ['hunt', 'cull', 'wall', 'deer_fence'] as const) expect(priceOf(board, full, { type })).toBeNull();
    for (const id of ['hunters', 'deer_came']) expect(play(board, full, { type: 'event', id })).toBe(full);
    const done = play(board, full, end);
    expect(done).toMatchObject({ herd: 0, herdBirths: 0, isHunted: false });
    expect(JSON.stringify(goalsNow(board, done))).not.toMatch(/deer|herd|yearly hunt/i);
    expect(isOver(done)).toBe(true);
    state = play(board, done, { type: 'goOn' });
  }
});
