import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, francePack } from '../../test/realData';
import { HANDS_OFF, goalsNow } from '../chapters';
import { GAPS, OPEN, THICKET, YOUNG_WOODS, isOpenLife } from '../land';
import { longGameIn, wildGameIn } from '../decks';
import { play, replay, startGame } from '../game';
import { countOf, hasGround, isAtHome, isOver, isWet } from '../ground';
import { eatenNext } from '../herd';
import { headlinesOf } from '../headlines';
import { unmetNeeds } from '../needs';
import { CREW_COST, NEW_WISH_COST, NURSERY_GROWS } from '../numbers';
import { canDo, priceOf } from '../prices';
import { MARSH, MEADOW, POND, WET_MEADOW, fitAt } from '../water';
import type { Board, GameState, Move } from '../board';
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
  const pile = [...new Set([...state.row, ...state.deck, ...(board.comers ?? [])])];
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
      const lateGoals = chapter >= 3 && (calm.rules ?? 0) >= 27
        ? calm.setting.id === 'old_field' ? 2 : calm.setting.id === 'beaver_pond' ? 1 : 0 : 0;
      expect(goalsNow(calm, state)).toHaveLength(3 + lateGoals);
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
    const board = longGameIn(decks.find(d => d.id === 'pennypack')!, species, symbiosis, 'a~flood')!;
    const start = { ...startGame(board), effort: 100, herd: 4 };
    const big: Move[] = [{ type: 'hunt' }, { type: 'crew' }, { type: 'pond' }, { type: 'dam' }];
    expect(big.map(m => priceOf(board, start, m))).toEqual([null, null, null, null]);
    const second = { ...start, long: { ...start.long!, chapter: 2, wentOn: true } };
    expect(big.every(m => canDo(board, second, m))).toBe(true);
    expect(isWet(play(board, second, { type: 'dam' }))).toBe(true);
  });

  it('do not count pulling weeds as help once trained volunteers would do it, from rules 14', () => {
      const board = longGameIn(decks[0], species, symbiosis, 'a')!;
      const start = startGame(board);
      const weed = board.invaders[0].species.id;
      const last: GameState = { ...start, effort: 50, herd: 0, long: { ...start.long!, chapter: 4, wentOn: true, began: 0, speciesBefore: 4, hasCrew: true } };
      const waited = play(board, last, end);
      const pulled = play(board, { ...waited, cover: { [weed]: 1 } }, { type: 'pull', id: weed });
      expect(goalsNow(board, play(board, pulled, end))[1].progress).toBe(`2 of ${HANDS_OFF}`);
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

});

describe('finishing changing land as itself', () => {
  it('updates the pond chapter job only under the new rules', () => {
    const deck = decks.find(d => d.id === 'beaver_pond')!;
    const old = longGameIn(deck, species, symbiosis, 'long-a', 26)!;
    const current = longGameIn(deck, species, symbiosis, 'long-a', 27)!;
    expect(old.chapters![1].job).toContain('Settle how much water there will be.');
    expect(current.chapters![1].job).toContain('Keep the pond and its beavers.');
  });

  describe('invaders that stay', () => {
    it('counts arrivals, prompt pulling, persistence and regrowth by rules version in both modes', () => {
      const deck = decks.find(d => d.id === 'pennypack')!;
      for (const make of [longGameIn, wildGameIn]) for (const rules of [24, 25, 26, 27, 28]) {
        const original = make(deck, species, symbiosis, 'long-hard-a', rules)!;
        const weed = original.invaders.find(i => !i.pest)!;
        const board = { ...original, invaders: [{ ...weed, arrives: 1, every: 0 }] };
        const initial = startGame(board);
        const start = { ...initial, cover: {}, regrowing: {}, effort: 100,
          long: { ...initial.long!, strikes: 999, lastInvader: 0 } };
        const arrived = play(board, start, end);
        expect(arrived.cover[weed.species.id]).toBe(1);
        expect(arrived.long!.lastInvader).toBe(rules < 28 ? 1 : 0);

        const pulled = play(board, arrived, { type: 'pull', id: weed.species.id });
        expect(pulled.cover[weed.species.id]).toBeUndefined();
        const cleared = play(board, pulled, end);
        expect(cleared.long!.lastInvader).toBe(rules < 28 ? 1 : 0);

        const stayed = play(board, arrived, end);
        expect(stayed.cover[weed.species.id]).toBeGreaterThan(0);
        expect(stayed.long!.lastInvader).toBe(2);

        const regrowing = { ...pulled, regrowing: { [weed.species.id]: { back: 2, planted: 0 } } };
        const returned = play(board, regrowing, end);
        expect(returned.cover[weed.species.id]).toBe(1);
        expect(returned.long!.lastInvader).toBe(rules < 28 ? 2 : 0);
      }
    });

    it('treats a weed removed by the crew and arriving again on the same turn as new', () => {
      const deck = decks.find(d => d.id === 'pennypack')!;
      const original = longGameIn(deck, species, symbiosis, 'long-hard-a', 28)!;
      const weed = original.invaders.find(i => !i.pest)!;
      const board = { ...original, invaders: [{ ...weed, arrives: 1, every: 0 }] };
      const start = startGame(board);
      const before = { ...start, cover: { [weed.species.id]: 1 },
        long: { ...start.long!, hasCrew: true, strikes: 999, lastInvader: 0 } };
      const after = play(board, before, end);
      expect(after.cover[weed.species.id]).toBe(1);
      expect(after.long!.lastInvader).toBe(0);
    });

    it('counts a pest only after it stays, and keeps the old goal wording for old games', () => {
      const deck = decks.find(d => d.id === 'worn_field')!;
      for (const make of [longGameIn, wildGameIn]) for (const rules of [27, 28]) {
        const original = make(deck, species, symbiosis, 'long-hard-w1~fallow', rules)!;
        const initial = startGame(original);
        const pest = make(decks.find(d => d.id === 'pennypack')!, species, symbiosis, 'long-hard-a', rules)!.invaders.find(i => i.pest)!;
        const board = { ...original, invaders: [{ ...pest, arrives: 1, every: 0, targets: [initial.patch[0]],
          pest: { ...pest.pest!, eatenBy: [], onlySlowed: true } }] };
        const start = { ...initial, cover: {}, long: { ...initial.long!, strikes: 999, lastInvader: 0 } };
        expect(goalsNow(board, start).some(goal => goal.text === (rules === 28
          ? '3 turns in which no invader stays' : '3 turns without an invader'))).toBe(true);
        const arrived = play(board, start, end);
        expect(arrived.cover[pest.species.id]).toBe(1);
        expect(arrived.long!.lastInvader).toBe(rules === 28 ? 0 : 1);
        const stayed = play(board, arrived, end);
        expect(stayed.cover[pest.species.id]).toBeGreaterThan(0);
        expect(stayed.long!.lastInvader).toBe(2);
      }
    });
  });

  it('reports the loss and recovery when the pond falls below marsh', () => {
    const deck = decks.find(d => d.id === 'beaver_pond')!;
    const message = 'The pond has lost its marsh water and cannot meet its goal. Repair the dam and feed the beavers to bring the water back.';
    for (const make of [longGameIn, wildGameIn]) for (const rules of [26, 27]) for (const chapter of [2, 3, 4, 5]) {
      const board = { ...make(deck, species, symbiosis, 'long-a', rules)!, invaders: [] };
      const start = startGame(board);
      const before = { ...start, water: MARSH, store: { ...start.store!, stored: MARSH, target: 0 },
        long: { ...start.long!, chapter, strikes: 999 } };
      const after = play(board, before, end);
      expect(after.water).toBeLessThan(MARSH);
      expect(after.news.includes(message)).toBe(rules === 27 && (chapter === 3 || chapter === 4));
      expect(headlinesOf(board, before, after).some(h => h.text === message)).toBe(rules === 27 && (chapter === 3 || chapter === 4));
      expect(play(board, after, end).news).not.toContain(message);
    }
  });

  it('reports the loss and recovery when a field becomes thicket', () => {
    const message = 'The field has lost its open ground to thicket and cannot meet its goal. Mow it back open.';
    for (const id of ['meadow', 'worn_field']) for (const make of [longGameIn, wildGameIn]) {
      const deck = decks.find(d => d.id === id)!;
      for (const rules of [26, 27]) for (const chapter of [2, 3, 4, 5]) {
        const board = { ...make(deck, species, symbiosis, 'long-a', rules)!, invaders: [] };
        const start = startGame(board);
        const before = { ...start, woody: 1, turn: 3, long: { ...start.long!, chapter, strikes: 999 } };
        const after = play(board, before, end);
        expect(after.woody).toBe(THICKET);
        expect(after.news.includes(message)).toBe(rules === 27 && (chapter === 3 || chapter === 4));
        expect(headlinesOf(board, before, after).some(h => h.text === message)).toBe(rules === 27 && (chapter === 3 || chapter === 4));
        expect(play(board, after, end).news).not.toContain(message);
      }
    }
  });

  it('reduces the late species goals for a smaller deal', () => {
    const data = buildIndexes([basePack]);
    const byId = new Map(data.species.map(s => [s.id, s]));
    for (const [id, limit, expected] of [['beaver_pond', 6, 0], ['meadow', 8, 1]] as const) {
      const original = data.decks.find(d => d.id === id)!;
      const matches = original.species.filter(key => id === 'meadow'
        ? isOpenLife(byId.get(key)!) : fitAt(byId.get(key)!, MEADOW) === 'none');
      const keep = new Set(matches.slice(0, limit));
      const deck = { ...original, neighbors: [], species: original.species.filter(key => !matches.includes(key) || keep.has(key)) };
      const board = longGameIn(deck, data.species, data.symbiosis, 'long-a', 27)!;
      for (const chapter of [3, 4]) {
        expect(board.chapters![chapter - 1].goals.at(-1)).toEqual({
          kind: id === 'meadow' ? 'grassland' : 'kept_pond', count: expected,
        });
      }
    }
  });

  for (const make of [longGameIn, wildGameIn]) {
    it(`keeps fields open in ${make.name}, without changing older goals`, () => {
      for (const id of ['meadow', 'worn_field']) {
        const deck = decks.find(d => d.id === id)!;
        const board = make(deck, species, symbiosis, 'long-a', 27)!;
        for (const rules of [24, 25, 26]) {
          const old = make(deck, species, symbiosis, 'long-a', rules)!;
          expect(old.chapters![2].goals).toHaveLength(3);
          expect(old.chapters![3].goals).toHaveLength(3);
        }
        for (const chapter of [3, 4]) {
          const start = startGame(board);
          const ready = everythingIn(board, { ...start, long: { ...start.long!, chapter, began: 0 } });
          const goals = (state: GameState) => goalsNow(board, state).slice(-2);
          expect(board.chapters![chapter - 1].goals.slice(-2)).toEqual([
            { kind: 'open', turns: 3 }, { kind: 'grassland', count: 10 },
          ]);
          expect(goals(ready).every(g => g.met)).toBe(true);
          if (chapter === 4) expect(isOver(play({ ...board, invaders: [] }, ready, end))).toBe(true);
          for (const woody of [THICKET, YOUNG_WOODS]) {
            const closed = { ...ready, woody, long: { ...ready.long!, lastThicket: ready.turn } };
            expect(goals(closed)[0].met).toBe(false);
            expect(isOver(play({ ...board, invaders: [] }, closed, end))).toBe(false);
          }
          expect(goals({ ...ready, patch: ready.patch.filter(id => !isOpenLife(board.speciesById.get(id)!)) })[1].met).toBe(false);
        }
      }
    });

    it(`requires beavers, wet ground and water-dependent species in ${make.name}`, () => {
      const deck = decks.find(d => d.id === 'beaver_pond')!;
      const board = make(deck, species, symbiosis, 'long-a', 27)!;
      for (const rules of [24, 25, 26]) {
        const old = make(deck, species, symbiosis, 'long-a', rules)!;
        const state = { ...startGame(old), water: MEADOW, long: { ...startGame(old).long!, chapter: 2 } };
        expect(goalsNow(old, state).find(g => g.text.includes('beavers keep'))?.met).toBe(true);
        expect(old.chapters![2].goals).toHaveLength(3);
        expect(old.chapters![3].goals).toHaveLength(3);
      }
      const state = startGame(board);
      const drained = { ...state, water: MEADOW, long: { ...state.long!, chapter: 2 } };
      expect(goalsNow(board, drained).find(g => g.text.includes('beavers keep'))?.met).toBe(false);
      for (const chapter of [3, 4]) {
        const ready = everythingIn(board, { ...state, long: { ...state.long!, chapter, began: 0 } });
        const beaver = ready.patch.find(id => board.speciesById.get(id)!.builds_dams)!;
        const waterLife = ready.patch.filter(id => fitAt(board.speciesById.get(id)!, MEADOW) === 'none');
        expect(board.chapters![chapter - 1].goals.at(-1)).toEqual({ kind: 'kept_pond', count: 4 });
        expect(waterLife.length).toBeGreaterThanOrEqual(4);
        const goal = (s: GameState) => goalsNow(board, s).at(-1)!;
        expect(goal({ ...ready, water: POND }).met).toBe(true);
        expect(goal({ ...ready, water: MARSH }).met).toBe(true);
        if (chapter === 4) expect(isOver(play({ ...board, invaders: [] }, ready, end))).toBe(true);
        for (const water of [MEADOW, WET_MEADOW]) {
          expect(goal({ ...ready, water }).met).toBe(false);
        }
        const drained = { ...ready, water: MEADOW, store: { ...ready.store!, stored: 0 }, count: { ...ready.count, [beaver]: 0 } };
        expect(isOver(play({ ...board, invaders: [] }, drained, end))).toBe(false);
        expect(goal({ ...ready, count: { ...ready.count, [beaver]: 3 } }).met).toBe(false);
        expect(goal({ ...ready, patch: ready.patch.filter(id => !waterLife.slice(3).includes(id)) }).met).toBe(false);
      }
    });
  }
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
