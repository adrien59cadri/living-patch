import { describe, expect, it } from 'vitest';
import { buildBoard } from '../deal';
import { lostNext, movesOnNext, play, replay, startGame } from '../game';
import { countOf, isOver, isPlant, nameOf } from '../ground';
import { BITE, MOST_DEER, CULL_SIZE, HERD_BREEDS_AT, eatenNext, HUNT_KEEPS } from '../herd';
import { diesNext, pestEatenBy, pestOf } from '../invaders';
import { dependOn, unlockedBy, unmetNeeds } from '../needs';
import { AWAY_COST, COST_PER_STEP, FOOD_EACH, NEW_ANIMALS, NEW_PLANTS, ROOM, THRIVING_AT, THRIVING_BONUS, COVER_POINTS, CULL_COST, EFFORT_PER_TURN, FENCE_COST, HELD_BONUS, INVADERS_ARRIVE, MOST_COVER, PROTECT_COST, DRIVES_PEST_OUT, KEYSTONE_LINKS, PEST_BITE, PILLAR_BONUS, PILLAR_LINKS, REGROWS_AFTER, RUNAWAY_AT, SPARED, SETBACK_STRIKES, STARTING_EFFORT, SWAP_COST, TURNS, VOLUNTEER_COST, HUNT_COST, LIVING_BANK, WALL_COST, WALL_TURNS, WISH_BONUS } from '../numbers';
import { birthsOf, roomFor, isUnhunted, strippedNext } from '../population';
import { canAdd, canDo, costOf, priceOf } from '../prices';
import { starsFor } from '../puzzle';
import { dailySeed } from '../random';
import { LONG_RULES } from '../rules';
import { chainSteps, isThriving, pillarsOf, scoreOf, totalOf, wishOf } from '../score';
import { plantsAtRisk, wouldBeHit } from '../trouble';
import type { Species } from '../../types';
import type { Board, GameState, Move } from '../board';
import type { Wish } from '../wishes';
import { SETTINGS } from '../settings';
import { longGameIn, puzzleIn, wildGameIn } from '../decks';
import { SETBACKS } from '../setbacks';
import { GUIDE_CHAIN, GUIDE_START, GUIDE_STEPS, guideBoard, guideStep } from '../guide';
import { shapeFor, shapes } from '../silhouettes';
import { FORM_ICONS } from '../designTokens';
import { buildIndexes } from '../../data';
import { makeSpecies, makeSymbiosis } from '../../test/fixtures';
import { basePack } from '../../test/realData';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const [deck] = decks;
const boardFor = (seed: string) => buildBoard(species, symbiosis, deck, seed)!;
const SEEDS = Array.from({ length: 40 }, (_, i) => `2026-01-${i}`);

const small: Board = {
  seed: 'x',
  setting: SETTINGS[1],
  speciesById: new Map(
    [makeSpecies('oak', 'tree'), makeSpecies('aster', 'wildflower'), makeSpecies('vole', 'mammal', { outbreaks: { title: 'x', url: 'https://example.org' } }),
      makeSpecies('owl', 'raptor', { conservation_status: 'EN' }), makeSpecies('vine', 'vine', { status: 'i' })]
      .map(s => [s.id, s]),
  ),
  needs: new Map([
    ['vole', [{ kind: 'food', phrase: 'finds food in', providers: ['oak'] }]],
    ['owl', [{ kind: 'food', phrase: 'finds food in', providers: ['vole'] }]],
  ]),
  links: [{ from: 'vole', to: 'oak', words: { label: 'eats seeds of', inverse: 'gives seeds to' } }, { from: 'owl', to: 'vole', words: { label: 'eats', inverse: 'is eaten by' } }],
  start: ['aster'],
  deck: ['owl', 'vole', 'oak'],
  invaders: [],
  eats: new Map(),
  hunters: new Map(),
  herd: 0,
  grazer: 'mammal_white-tailed-deer',
  browsed: new Map([['oak', true], ['aster', false]]),
  setback: SETBACKS.blight,
  setbackStrikes: 8,
  wish: null,
};
const at = (turn: number, over: Partial<GameState> = {}): GameState => ({ ...startGame(small), turn, ...over });
const end: Move = { type: 'end' };

describe('rules', () => {
  it('lets an animal in only when its food is there', () => {
    let state = startGame(small);
    expect(canAdd(small, state, 'vole')).toBe(false);
    expect(play(small, state, { type: 'add', id: 'vole' })).toBe(state);
    for (const id of ['oak', 'vole', 'owl']) {
      while (!canAdd(small, state, id)) state = play(small, state, end);
      state = play(small, state, { type: 'add', id });
    }
    expect(state.patch).toEqual(['aster', 'oak', 'vole', 'owl']);
  });

  it('says which waiting animals a card would let in', () => {
    expect(unlockedBy(small, startGame(small), 'oak')).toEqual(['vole']);
  });

  it('scores food chains, links and threatened species', () => {
    // Vole 2 + owl 5, two links, one threatened species for 2
    expect(scoreOf(small, ['oak', 'vole', 'owl'])).toEqual({ species: 3, chain: 7, links: 2, pillars: 0, threatened: 1, thriving: 0, held: false, wished: false, cover: 0, total: 11 });
    expect(scoreOf(small, ['oak', 'aster']).total).toBe(0);
  });

  it('counts steps up the food chain, even when two animals eat each other', () => {
    expect([...chainSteps(small, ['oak', 'vole', 'owl']).values()]).toEqual([0, 1, 2]);
    const circle = { ...small, needs: new Map([...small.needs, ['vole', [{ kind: 'food' as const, phrase: '', providers: ['oak', 'owl'] }]]]) };
    expect(chainSteps(circle, ['oak', 'vole', 'owl']).get('owl')).toBe(2);
  });

  it('gives a bonus when the blight strikes and no animal leaves', () => {
    const board = { ...small, needs: new Map([...small.needs, ['vole', [{ kind: 'food' as const, phrase: '', providers: ['oak', 'aster'] }]]]) };
    const next = play(board, at(small.setbackStrikes - 1, { patch: ['aster', 'oak', 'vole'] }), end);
    expect(next).toMatchObject({ held: true });
    expect(next.patch).toContain('vole');
    expect(totalOf(board, next)).toBe(scoreOf(board, next.patch, { count: next.count }).total + HELD_BONUS);
  });

  it('takes the most used plant in the blight, then whatever depended on it', () => {
    const next = play(small, at(small.setbackStrikes - 1, { patch: ['aster', 'oak', 'vole', 'owl'] }), end);
    expect(next.patch).toEqual(['aster']);
    expect(next.lost.map(l => l.id)).toEqual(['oak', 'vole', 'owl']);
    expect(next.held).toBe(false);
  });

  it('lets an invasive plant spread until it is pulled out, for more the longer it grows', () => {
    const board = { ...small, invaders: [{ species: small.speciesById.get('vine')!, targets: ['aster', 'oak'], arrives: 4 }] };
    const pull: Move = { type: 'pull', id: 'vine' };
    const invaded = play(board, at(3, { patch: ['aster', 'oak'], effort: 9 }), end);
    expect(invaded).toMatchObject({ cover: { vine: 1 }, patch: ['aster', 'oak'] });
    expect(totalOf(board, invaded)).toBe(-COVER_POINTS);
    expect(canAdd(board, { ...invaded, patch: [], row: ['oak'] }, 'oak')).toBe(false);
    expect(play(board, invaded, pull)).toMatchObject({ cover: {}, turn: 4 });

    // One plant for each step it has spread
    const later = play(board, { ...invaded, count: {} }, end);
    expect(later).toMatchObject({ cover: { vine: 2 }, patch: ['oak'] });
    expect(priceOf(board, later, pull)!).toBeGreaterThan(priceOf(board, invaded, pull)!);
    let state = later;
    for (let i = 0; i < 4; i++) state = play(board, state, end);
    expect(state).toMatchObject({ cover: { vine: MOST_COVER }, patch: [] });
  });

  it('lets a big herd eat what it likes best, unless it is fenced or the herd is reduced', () => {
    const state = at(0, { patch: ['oak', 'aster'], count: {}, herd: 3, effort: 9 });
    expect(eatenNext(small, state)).toEqual(['oak']);
    expect(play(small, state, end).patch).toEqual(['aster']);
    expect(eatenNext(small, { ...state, herd: 5 })).toEqual(['oak', 'aster']);

    const fenced = play(small, state, { type: 'fence', id: 'oak' });
    expect(fenced).toMatchObject({ fenced: ['oak'], effort: 9 - FENCE_COST });
    expect(play(small, fenced, end).patch).toEqual(['oak']);
    expect(canDo(small, fenced, { type: 'fence', id: 'oak' })).toBe(false);

    const fewer = play(small, state, { type: 'cull' });
    expect(fewer).toMatchObject({ herd: 3 - CULL_SIZE, effort: 9 - CULL_COST });
    expect(play(small, fewer, end).patch).toEqual(['oak', 'aster']);
    expect(play(small, at(0, { herd: 1, herdBirths: HERD_BREEDS_AT - 1 }), end).herd).toBe(2);
  });

  it('pays volunteers back over time, each group costing more than the last', () => {
    const state = play(small, at(0, { effort: VOLUNTEER_COST }), { type: 'volunteer' });
    expect(state).toMatchObject({ effort: 0, volunteers: 1 });
    expect(play(small, state, end).effort).toBe(EFFORT_PER_TURN + 1);
    expect(priceOf(small, state, { type: 'volunteer' })!).toBeGreaterThan(VOLUNTEER_COST);
  });

  it('allows several moves in one turn, as long as there is effort', () => {
    const state = play(small, play(small, startGame(small), { type: 'add', id: 'oak' }), { type: 'swap' });
    expect(state).toMatchObject({ turn: 0, effort: STARTING_EFFORT - 1 - SWAP_COST });
    expect(play(small, { ...state, effort: 0 }, { type: 'swap' }).effort).toBe(0);
  });

  it('takes only the plants each setback is known to harm', () => {
    const plants = (setback: keyof typeof SETBACKS) => {
      const board = {
        ...small, setback: SETBACKS[setback],
        speciesById: new Map([
          makeSpecies('plant_white-oak', 'tree', { habitat: ['forest'] }), makeSpecies('cattail', 'plant', { habitat: ['marsh', 'pond'] }),
          makeSpecies('maple', 'tree', { habitat: ['forest', 'wetland'] }), makeSpecies('vole', 'mammal', { habitat: ['field'] }),
        ].map(s => [s.id, s])),
      };
      return plantsAtRisk(board, [...board.speciesById.keys()]);
    };
    expect(plants('flood')).toEqual(['plant_white-oak']);
    expect(plants('drought')).toEqual(['cattail']);
  });

  it.each([[37, 5, 0], [38, 1, 0], [38, 2, 1], [38, 5, 3]])('rules %i flood cover %i leaves %i after growth', (rules, cover, left) => {
    const wet = new Map([...small.speciesById].map(([id, s]) => [id, { ...s, habitat: ['forest' as const] }]));
    const board = { ...small, rules, speciesById: wet, setback: SETBACKS.flood, browsed: new Map() };
    const before = at(board.setbackStrikes - 1, { patch: ['oak'], count: { oak: cover } });
    const after = play(board, before, end);
    expect(after.patch.includes('oak')).toBe(left > 0);
    if (left) expect(after.news).toContain(`The flood thinned ${nameOf(board, 'oak')} to ${left}.`);
    expect(before.count.oak).toBe(cover);
    const fresh = play(board, { ...before, freshPlants: ['oak'] }, end);
    expect(fresh.patch).not.toContain('oak');
    expect(fresh.freshPlants).toBeUndefined();
  });

  it('can stop a setback for effort, without the bonus', () => {
    const wet = new Map([...small.speciesById].map(([id, s]) => [id, { ...s, habitat: ['forest' as const] }]));
    const board = { ...small, speciesById: wet, setback: SETBACKS.flood, browsed: new Map() };
    const before = at(3, { patch: ['oak', 'vole'], effort: PROTECT_COST });
    expect(wouldBeHit(board, before, 'oak')).toBe(true);
    let state = play(board, before, { type: 'protect' });
    expect(state).toMatchObject({ turn: 3, effort: 0, isProtected: true });
    expect(wouldBeHit(board, state, 'oak')).toBe(false);
    expect(canDo(board, state, { type: 'protect' })).toBe(false);
    while (!isOver(state)) state = play(board, state, end);
    expect(state).toMatchObject({ patch: ['oak', 'vole'], held: false });
    expect(play(board, { ...before, effort: PROTECT_COST - 1 }, { type: 'protect' }).isProtected).toBe(false);
    expect(canDo(small, before, { type: 'protect' })).toBe(false);
  });

  it('replays saved moves, and refuses ones that no longer fit', () => {
    const state = replay(small, [{ type: 'add', id: 'oak' }, end, { type: 'add', id: 'vole' }]);
    expect(state).toMatchObject({ turn: 1, patch: ['aster', 'oak', 'vole'] });
    expect(replay(small, [{ type: 'add', id: 'vole' }])).toBeNull();
  });

  it('stops after the last turn', () => {
    const done = at(TURNS);
    for (const type of ['swap', 'end'] as const) expect(play(small, done, { type })).toBe(done);
  });
});

describe('breeding', () => {
  const births = (n: number) => birthsOf(small, { patch: ['oak'], count: { oak: n } }, 'oak');

  it('brings more young the more there are, until the room runs out', () => {
    expect(births(4)).toBeGreaterThan(births(2));
    expect(births(2)).toBeGreaterThan(births(1));
    expect(births(ROOM - 1)).toBeLessThan(births(ROOM / 2));
    expect(births(ROOM)).toBe(0);
    for (let n = 1; n < ROOM; n++) expect(births(n)).toBeGreaterThan(0);
  });

  it('is held back by food, and too many animals die down to what it feeds', () => {
    const count = { oak: 4 * FOOD_EACH, vole: 2 };
    expect(roomFor(small, { patch: ['oak', 'vole'], count }, 'vole')).toBe(4);
    let state = at(0, { patch: ['oak', 'vole'], count: { oak: 1, vole: 10 } });
    expect(birthsOf(small, state, 'vole')).toBeLessThan(0);
    for (let i = 0; i < 7; i++) state = play(small, state, end);
    expect(countOf(small, state, 'oak')).toBe(ROOM);
    expect(countOf(small, state, 'vole')).toBe(ROOM / FOOD_EACH);
  });

  it('starts new arrivals small, and earns a point for each animal that thrives', () => {
    const planted = play(small, startGame(small), { type: 'add', id: 'oak' });
    expect(countOf(small, planted, 'oak')).toBe(NEW_PLANTS);
    expect(countOf(small, play(small, planted, { type: 'add', id: 'vole' }), 'vole')).toBe(NEW_ANIMALS);
    const score = (vole: number) => scoreOf(small, ['oak', 'vole'], { count: { oak: ROOM, vole } }).total;
    expect(score(THRIVING_AT) - score(THRIVING_AT - 1)).toBe(THRIVING_BONUS);
  });

  it('lets a big stand survive the deer where a young one is gone', () => {
    const stand = (oak: number) => at(0, { patch: ['oak'], herd: 3, count: { oak } });
    expect(diesNext(small, stand(BITE))).toEqual(['oak']);
    expect(diesNext(small, stand(BITE + 1))).toEqual([]);
    expect(play(small, stand(BITE + 1), end).patch).toEqual(['oak']);
  });

  it('makes a big herd grow faster than a small one, up to a limit', () => {
    const turnsToGrow = (herd: number) => {
      let state = at(0, { herd });
      while (state.herd === herd) state = play(small, state, end);
      return state.turn;
    };
    expect(turnsToGrow(4)).toBeLessThan(turnsToGrow(2));
    expect(turnsToGrow(2)).toBeLessThan(turnsToGrow(1));
    expect(play(small, at(0, { herd: MOST_DEER }), end).herd).toBe(MOST_DEER);
  });
});

describe('boards built from the real data', () => {
  it('are the same for the same day and differ between days', () => {
    expect(boardFor('2026-05-01').deck).toEqual(boardFor('2026-05-01').deck);
    expect(boardFor('2026-05-01').deck).not.toEqual(boardFor('2026-05-02').deck);
    expect(dailySeed(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('bring two different invaders and a setback, with time in between, and put something at risk', () => {
    expect(INVADERS_ARRIVE[1][0] - INVADERS_ARRIVE[0][1]).toBeGreaterThanOrEqual(2);
    expect(SETBACK_STRIKES[0] - INVADERS_ARRIVE[1][1]).toBeGreaterThanOrEqual(2);
    for (const board of SEEDS.map(boardFor)) {
      expect(new Set(board.invaders.map(i => i.species.id)).size).toBe(2);
      expect(board.invaders.flatMap(i => i.targets).some(t => board.start.includes(t))).toBe(true);
      expect([...board.browsed.values()].filter(Boolean).length).toBeGreaterThan(1);
      expect([...board.start, ...board.deck]).not.toContain('mammal_white-tailed-deer');
      if (board.setback.hits) expect(plantsAtRisk(board, board.start).length).toBeGreaterThan(0);
    }
  });

  it('do not change when another region is switched on', () => {
    const elsewhere = makeSpecies('bird_magpie', 'songbird', { region: 'france' });
    const all = buildBoard(
      [elsewhere, ...species], [...symbiosis, makeSymbiosis('predation', elsewhere.id, ['amphibian_green-frog'])], deck, 'a',
    )!;
    expect(all.deck).toEqual(boardFor('a').deck);
  });

  it('let every species in the deck be placed, given enough turns', () => {
    for (const seed of SEEDS) {
      const board = boardFor(seed);
      const all = [...board.start, ...board.deck];
      expect(new Set(all).size).toBe(all.length);
      const patch = all.filter(id => isPlant(board.speciesById.get(id)!));
      for (let grew = true; grew;) {
        const next = all.find(id => !patch.includes(id) && unmetNeeds(board, patch, id).length === 0);
        grew = !!next;
        if (next) patch.push(next);
      }
      expect(patch).toHaveLength(all.length);
    }
  });

  it('always leave animals with what they need, whatever is played', () => {
    for (const seed of SEEDS) {
      const board = boardFor(seed);
      let state = startGame(board);
      while (!isOver(state)) {
        const id = state.row.find(c => canAdd(board, state, c));
        const move: Move = id && state.turn % 4 !== 3 ? { type: 'add', id } : end;
        state = play(board, state, move);
        expect(state.patch.filter(p => unmetNeeds(board, state.patch, p).length > 0)).toEqual([]);
        expect(new Set([...state.row, ...state.deck, ...state.patch]).size)
          .toBe(state.row.length + state.deck.length + state.patch.length);
      }
    }
  });

  it('come with a goal that can be reached but not by adding just anything', () => {
    for (const seed of SEEDS.slice(0, 15)) {
      const { board, goal } = puzzleIn(deck, species, symbiosis, seed)!;
      expect(board.seed).toBe(seed);
      expect(goal.stars).toEqual([...goal.stars].sort((a, b) => a - b));
      expect(goal.best).toBeGreaterThanOrEqual(60);
      expect(totalOf(board, goal.end)).toBe(goal.best);
      expect(starsFor(goal, goal.best)).toBe(3);
      expect(starsFor(goal, 0)).toBe(0);
    }
    expect(puzzleIn(deck, species, symbiosis, 'a')).toEqual(puzzleIn(deck, species, symbiosis, 'a'));
  });

  it('give nothing rather than a broken puzzle when there is too little data', () => {
    expect(buildBoard(species, symbiosis, { ...deck, region: 'florida' }, 'a')).toBeNull();
  });
});

describe('the cost of a species', () => {
  it('rises up the food chain, and falls when there is more to eat', () => {
    expect(costOf(small, { patch: ['aster'] }, 'oak').total).toBe(1);
    expect(costOf(small, { patch: ['oak'] }, 'vole').total).toBe(1 + COST_PER_STEP);
    // Endangered, so 1 more
    expect(costOf(small, { patch: ['oak', 'vole'] }, 'owl').total).toBe(2 + 2 * COST_PER_STEP);
    const richer: Board = { ...small, needs: new Map([['vole', [{ kind: 'food', phrase: 'finds food in', providers: ['oak', 'aster'] }]]]) };
    expect(costOf(richer, { patch: ['oak', 'aster'] }, 'vole').total).toBe(COST_PER_STEP);
  });

  it('is higher for a species from another kind of land', () => {
    const from = (habitat: Species['habitat']) => ({
      ...small, speciesById: new Map([...small.speciesById].map(([id, s]) => [id, { ...s, habitat }])),
    });
    const extra = (board: Board, id: string) => costOf(board, { patch: ['aster', 'oak'] }, id).total - costOf(small, { patch: ['aster', 'oak'] }, id).total;
    expect([extra(from(['pond']), 'oak'), extra(from(['pond']), 'vole')]).toEqual([AWAY_COST.plant, AWAY_COST.animal]);
    expect(extra(from(['pond', 'meadow']), 'vole')).toBe(0);
  });

  it('is paid when the species is added, and ending the turn brings more', () => {
    let state = startGame(small);
    state = play(small, state, { type: 'add', id: 'oak' });
    expect(state.effort).toBe(STARTING_EFFORT - 1);
    state = play(small, state, { type: 'add', id: 'vole' });
    expect(state.effort).toBe(STARTING_EFFORT - 2 - COST_PER_STEP);
    state = { ...state, effort: 1 };
    expect(canAdd(small, state, 'owl')).toBe(false);
    expect(play(small, state, { type: 'add', id: 'owl' })).toBe(state);
    const row = state.row;
    while (!canAdd(small, state, 'owl')) state = play(small, state, end);
    expect(state.row).toEqual(row);
    expect(play(small, state, { type: 'add', id: 'owl' }).patch).toContain('owl');
  });
});

describe('the guided first game', () => {
  const board = guideBoard(species, symbiosis)!;
  const [plant, eater, hunter] = GUIDE_CHAIN.map((id): Move => ({ type: 'add', id }));
  /** Plays up to the deer, and checks that each step asks for something that can be done */
  const toTheDeer = () => {
    let state = startGame(board);
    for (const [i, move] of [plant, eater, end, hunter, end].entries()) {
      expect(guideStep(board, state)).toBe(GUIDE_STEPS[i]);
      expect(canDo(board, state, move), GUIDE_STEPS[i]).toBe(true);
      // Only one card can be added at a time, so nobody can go wrong
      expect(state.row.filter(c => canAdd(board, state, c))).toEqual(move.type === 'add' ? [move.id] : []);
      state = play(board, state, move);
    }
    expect(chainSteps(board, state.patch).get(GUIDE_CHAIN[2])).toBe(2);
    expect(guideStep(board, state)).toBe('deer');
    return state;
  };

  it('ends well with either answer to the deer', () => {
    for (const answer of [{ type: 'cull' }, { type: 'fence', id: GUIDE_START[0] }] as Move[]) {
      const state = toTheDeer();
      expect(canDo(board, state, answer)).toBe(true);
      const after = play(board, state, answer);
      expect(guideStep(board, after)).toBeNull();
      expect(play(board, after, end).patch).toEqual(expect.arrayContaining(GUIDE_START));
    }
  });

  it('tells the truth about what the deer would do', () => {
    const state = toTheDeer();
    expect(eatenNext(board, state)).toEqual([GUIDE_START[0]]);
    expect(play(board, state, end).lost.map(l => l.id)).toEqual(GUIDE_START);
  });

  it('is left out when its species are not loaded', () => expect(guideBoard([], [])).toBeNull());
});

describe('pillars of the patch', () => {
  const animals = Array.from({ length: PILLAR_LINKS }, (_, i) => `animal${i}`);
  const boardWith = (isKeystone?: true): Board => ({
    ...small,
    speciesById: new Map([makeSpecies('oak', 'tree', { is_keystone: isKeystone }), ...animals.map(id => makeSpecies(id, 'mammal'))].map(s => [s.id, s])),
    needs: new Map(animals.map(id => [id, [{ kind: 'food', phrase: 'finds food in', providers: ['oak'] }]])),
    links: animals.map(id => ({ from: id, to: 'oak', words: { label: 'eats seeds of', inverse: 'gives seeds to' } })),
  });

  it('are species with many links, and a keystone species needs fewer', () => {
    for (const [board, needed] of [[boardWith(), PILLAR_LINKS], [boardWith(true), KEYSTONE_LINKS]] as const) {
      const without = ['oak', ...animals.slice(0, needed - 1)];
      const enough = ['oak', ...animals.slice(0, needed)];
      expect([...pillarsOf(board, without)]).toEqual([]);
      expect([...pillarsOf(board, enough)]).toEqual(['oak']);
      expect(scoreOf(board, enough).total - scoreOf(board, enough).chain - needed).toBe(PILLAR_BONUS);
    }
  });
});

describe('eating and being eaten', () => {
  const board: Board = { ...small, setbackStrikes: Infinity, eats: new Map([['vole', ['oak']], ['owl', ['vole']]]), hunters: new Map([['vole', ['owl']]]) };
  // No deer wander in
  const web = (patch: string[]) => at(0, { patch, herdBirths: -1000, count: Object.fromEntries(patch.map(id => [id, small.needs.has(id) ? 2 : 12])) });
  const history = (patch: string[], turns: number) => {
    const states = [web(patch)];
    for (let i = 0; i < turns; i++) states.push(play(board, states[i], end));
    return states;
  };

  it('lets a plant eater that nothing hunts boom, strip its plant and vanish with it', () => {
    const states = history(['oak', 'aster', 'vole'], 10);
    const voles = states.map(s => s.count.vole ?? 0);
    expect(Math.max(...voles)).toBeGreaterThanOrEqual(RUNAWAY_AT);
    const last = states[10];
    expect(last.patch).toEqual(['aster']);
    expect(last.lost[0].reason).toContain('was stripped by vole');
  });

  it('settles it with one hunter', () => {
    const last = history(['oak', 'aster', 'vole', 'owl'], 30)[30];
    expect(last.patch).toEqual(['oak', 'aster', 'vole', 'owl']);
    expect(last.count.vole).toBeLessThan(RUNAWAY_AT);
    expect(last.count.oak).toBeGreaterThan(SPARED);
  });

  it('says so before it happens', () => {
    const wild = at(3, { patch: ['oak', 'vole'], count: { oak: 4, vole: 8 } });
    expect(strippedNext(board, wild)).toEqual([{ id: 'oak', by: 'vole' }]);
    expect(lostNext(board, wild)).toEqual(['oak', 'vole']);
    expect(play(board, wild, end).patch).toEqual([]);
  });

  it('does not count running wild as thriving', () => {
    const count = { oak: 12, vole: THRIVING_AT, owl: 2 };
    expect(isThriving(board, { patch: ['oak', 'vole'], count }, 'vole')).toBe(false);
    expect(isThriving(board, { patch: ['oak', 'vole', 'owl'], count }, 'vole')).toBe(true);
  });

  it('only lets animals run wild that something in the deck hunts', () => {
    for (const seed of SEEDS.slice(0, 10)) {
      const real = boardFor(seed);
      const all = [...real.start, ...real.deck];
      for (const [id, hunters] of real.hunters) {
        expect(hunters.length).toBeGreaterThan(0);
        expect(isUnhunted(real, all, id)).toBe(false);
      }
    }
  });
});

describe('a long game', () => {
  const long = longGameIn(deck, species, symbiosis, 'long-test')!;
  /** Plays on without much thought, for as long as asked */
  const playOn = (turns: number, long: Board) => {
    let state = startGame(long);
    const seen = { arrivals: new Set<string>(), setbacks: new Set<number>(), wishes: [state.long!.wish] };
    while (state.turn < turns) {
      const card = state.row.find(id => canAdd(long, state, id));
      const pull = long.invaders.map((i): Move => ({ type: 'pull', id: i.species.id })).find(m => canDo(long, state, m));
      const move: Move = isOver(state) ? { type: 'goOn' } : pull ?? (state.herd >= 3 && canDo(long, state, { type: 'cull' }) ? { type: 'cull' } : card ? { type: 'add', id: card } : end);
      state = play(long, state, move);
      Object.keys(state.cover).forEach(id => seen.arrivals.add(id));
      // It came, even if native plants left it no room
      long.invaders.filter(i => state.news.some(n => n.startsWith(`${nameOf(long, i.species.id)} came by`))).forEach(i => seen.arrivals.add(i.species.id));
      seen.setbacks.add(state.long!.strikes);
      if (state.long!.wish !== seen.wishes[seen.wishes.length - 1]) seen.wishes.push(state.long!.wish);
    }
    return { state, ...seen };
  };
  const { state, arrivals, setbacks, wishes } = playOn(100, long);

  it('never ends, and keeps bringing invaders and setbacks', () => {
    expect(isOver(state)).toBe(false);
    expect(arrivals.size).toBeGreaterThan(6);
    expect(setbacks.size).toBeGreaterThan(6);
    expect(state.patch.length).toBeGreaterThan(8);
  });

  it('offers a lost species again, even after the last card was played', () => {
    const start = startGame(long);
    const lost = long.start[0];
    const used: GameState = { ...start, row: [], deck: [lost], patch: start.patch.filter(id => id !== lost) };
    const next = play(long, used, end);
    expect(next.row).toContain(lost);
    expect(next.deck).not.toContain(lost);
  });

  it('moves a card on after a turn in which none was added, but not the one wished for', () => {
    let state = startGame(long);
    const first = movesOnNext(long, state)!;
    const row = state.row;
    state = play(long, state, end);
    expect(state.row).toHaveLength(row.length);
    expect(state.row).not.toContain(first);
    expect(state.deck[state.deck.length - 1]).toBe(first);
    const [card] = state.row.filter(id => canAdd(long, state, id));
    const added = play(long, state, { type: 'add', id: card });
    expect(movesOnNext(long, added)).toBeNull();
    expect(play(long, added, end).row).toEqual(added.row);
    const wished: GameState = { ...state, long: { ...state.long!, wish: { kind: 'bring', id: state.row[0] } } };
    expect(movesOnNext(long, wished)).toBe(state.row[1]);
  });


  it('follows each wish with another that has not come true yet', () => {
    const games = [{ long, state, wishes }, ...['a', 'b', 'c'].map(seed => {
      const other = longGameIn(deck, species, symbiosis, seed)!;
      return { long: other, ...playOn(100, other) };
    })];
    for (const game of games) {
      expect(game.wishes).toHaveLength(game.state.long!.wishes + 1);
      expect(wishOf(game.long, game.state)!.met).toBe(false);
    }
    // One game can be unlucky, so this looks at several
    const met = games.map(game => game.state.long!.wishes);
    expect(met.reduce((a, b) => a + b)).toBeGreaterThanOrEqual(2 * games.length);
  });

  it('gives lost species another chance, and never deals one twice', () => {
    const everywhere = [...state.patch, ...state.row, ...state.deck];
    expect(new Set(everywhere).size).toBe(everywhere.length);
    expect(new Set(everywhere)).toEqual(new Set([...long.start, ...long.deck, ...long.chapters!.slice(0, state.long!.chapter).flatMap(c => c.brings), ...(state.long!.wetDealt ? long.wetLife! : []), ...(state.long!.hasPond ? long.pondLife! : [])]));
  });

  it('is the same again when its moves are played again', () => {
    const moves: Move[] = [];
    let now = startGame(long);
    for (let i = 0; i < 60; i++) {
      const card = now.row.find(id => canAdd(long, now, id));
      moves.push(card ? { type: 'add', id: card } : end);
      now = play(long, now, moves[i]);
    }
    expect(replay(long, moves)).toEqual(now);
  });
});

describe('a pest', () => {
  const beetle = makeSpecies('beetle', 'beetle', { status: 'i' });
  const board: Board = { ...small, invaders: [{ species: beetle, targets: ['oak'], arrives: 4, pest: { eatenBy: ['vole', 'owl'] } }] };
  const infested = (patch: string[], cover = 1) => at(4, { patch, cover: { beetle: cover }, count: { oak: 12, aster: 12, vole: 4, owl: 2 }, effort: 9 });

  it('comes only where its tree is', () => {
    expect(play(board, at(3, { patch: ['oak', 'aster'] }), end).cover).toEqual({ beetle: 1 });
    const spared = play(board, at(3, { patch: ['aster'] }), end);
    expect(spared.cover).toEqual({});
    expect(spared.news.join()).toContain('found no tree');
  });

  it('spreads and kills its tree, leaves others alone, and can not be pulled out', () => {
    const state = infested(['oak', 'aster']);
    expect(priceOf(board, state, { type: 'pull', id: 'beetle' })).toBeNull();
    const next = play(board, state, end);
    expect(next.cover).toEqual({ beetle: 2 });
    expect(next.news.join()).toContain(`killed ${PEST_BITE} of your oak`);
    let later = next;
    for (let i = 0; i < 3; i++) later = play(board, later, end);
    expect(later.patch).toEqual(['aster']);
    expect(later.lost[0].reason).toBe('was killed by beetle');
    // Without the tree it dies back, and then the tree can return
    expect(canAdd(board, { ...later, row: ['oak'], cover: { beetle: 1 }, effort: 9 }, 'oak')).toBe(false);
    for (let i = 0; i < MOST_COVER; i++) later = play(board, later, end);
    expect(later.cover).toEqual({});
  });

  it('is held by one animal that eats it, and driven out by more', () => {
    let held = infested(['oak', 'vole']);
    for (let i = 0; i < 3; i++) held = play(board, held, end);
    expect(held).toMatchObject({ cover: { beetle: 1 }, patch: ['oak', 'vole'] });
    expect(DRIVES_PEST_OUT).toBe(2);
    const out = play(board, infested(['oak', 'vole', 'owl']), end);
    expect(out.cover).toEqual({});
    expect(out.patch).toContain('oak');
  });

  it('is named on its tree and on what eats it, while it matters', () => {
    expect(pestOf(board, at(1), 'oak')?.species.id).toBe('beetle');
    expect(pestEatenBy(board, at(1), 'vole')?.species.id).toBe('beetle');
    expect(pestEatenBy(board, at(6), 'vole')).toBeUndefined();
    expect(pestEatenBy(board, at(1), 'aster')).toBeUndefined();
  });
});

describe('an invasive plant that was pulled out', () => {
  const vine = small.speciesById.get('vine')!;
  const board: Board = { ...small, invaders: [{ species: vine, targets: [], arrives: 1 }] };
  const pulled = (herd: number) => play(board, at(2, { patch: [], herd, cover: { vine: 1 }, effort: 9, row: ['oak', 'aster'], deck: [] }), { type: 'pull', id: 'vine' });
  const endTurns = (from: GameState, count: number) => Array.from({ length: count }).reduce<GameState>(s => play(board, s, end), from);

  it('grows back when nothing is planted', () => {
    expect(endTurns(pulled(0), REGROWS_AFTER - 1).cover).toEqual({});
    expect(endTurns(pulled(0), REGROWS_AFTER).cover).toEqual({ vine: 1 });
  });

  it('stays out for good once natives take its place, which takes two where deer eat', () => {
    const one = (herd: number) => play(board, pulled(herd), { type: 'add', id: 'oak' });
    expect(endTurns(one(0), REGROWS_AFTER + 2).cover).toEqual({});
    expect(endTurns(one(4), REGROWS_AFTER).cover).toEqual({ vine: 1 });
    expect(endTurns(play(board, one(4), { type: 'add', id: 'aster' }), REGROWS_AFTER).cover).toEqual({});
  });
});

describe('losing species', () => {
  it('never comes from pulling out a plant', () => {
    const vine = small.speciesById.get('vine')!;
    const board = { ...small, invaders: [{ species: vine, targets: ['oak'], arrives: 1 }] };
    const state = at(4, { patch: ['oak', 'vole', 'owl'], cover: { vine: 3 }, effort: 9 });
    const after = play(board, state, { type: 'pull', id: 'vine' });
    expect(after.patch).toEqual(state.patch);
    expect(after.lost).toEqual([]);
  });

  it('names what each animal depended on, all the way up, and says so beforehand', () => {
    const state = at(4, { patch: ['oak', 'vole', 'owl'], herd: 3 });
    expect(dependOn(small, state, ['oak'])).toEqual(['vole', 'owl']);
    const { lost } = play(small, state, end);
    expect(lost.map(l => l.id)).toEqual(['oak', 'vole', 'owl']);
    expect(lost[1].reason).toBe(`left: ${nameOf(small, 'oak')} was its last food here`);
    expect(lost[2].reason).toBe(`left: ${nameOf(small, 'vole')} was its last food here`);
  });
});

describe('the warning before the end of a turn', () => {
  it('names exactly what is lost, over whole careless games', () => {
    let losses = 0;
    for (const seed of SEEDS) {
      const board = boardFor(seed);
      let state = startGame(board);
      while (!isOver(state)) {
        const id = state.row.find(c => canAdd(board, state, c));
        if (id) state = play(board, state, { type: 'add', id });
        const warned = lostNext(board, state);
        const after = play(board, state, end);
        expect([...warned].sort()).toEqual(state.patch.filter(p => !after.patch.includes(p)).sort());
        losses += warned.length;
        state = after;
      }
    }
    expect(losses).toBeGreaterThan(50);
  });

  // Found by the simulation audit: the forecast once knew nothing of closing gaps, a closing meadow or a mixed blight
  it.each([['meadow', 'trees took over the meadow'], ['backyard_wood', 'when the gap closed'], ['pennypack', 'by the blight']])('names them in long games in %s too', (place, reason) => {
    const deck = decks.find(d => d.id === place)!;
    const reasons: string[] = [];
    for (const deal of [longGameIn, wildGameIn]) for (const [seed, rules] of [['long-p3001', LONG_RULES], ['slow-p3003', LONG_RULES], ['slow-gentle-p3002', LONG_RULES], ['long-p3004', LONG_RULES], ['long-p3005', LONG_RULES]] as const) {
      const board = deal(deck, species, symbiosis, seed, rules)!;
      let state = startGame(board);
      while (state.turn < 40) {
        if (isOver(state)) state = play(board, state, { type: 'goOn' });
        // Light that will not last, for the gap to close later
        if (canDo(board, state, { type: 'fell' })) state = play(board, state, { type: 'fell' });
        for (const id of state.row) if (canAdd(board, state, id)) state = play(board, state, { type: 'add', id });
        const warned = lostNext(board, state);
        const after = play(board, state, end);
        const lost = after.lost.slice(state.lost.length);
        expect(warned).toEqual(lost.map(l => l.id));
        reasons.push(...lost.map(l => l.reason));
        state = after;
      }
    }
    expect(reasons.join()).toContain(reason);
  });
});

describe('the wish', () => {
  const nearEnd = (wish: Wish, over: Partial<GameState> = {}) => {
    const board = { ...small, wish };
    return { board, state: at(TURNS - 1, { patch: ['oak', 'vole', 'owl'], ...over }) };
  };
  const granted = (wish: Wish, over?: Partial<GameState>) => {
    const { board, state } = nearEnd(wish, over);
    return play(board, state, end).wished;
  };

  it('is granted or not for each kind', () => {
    expect(granted({ kind: 'bring', id: 'owl' })).toBe(true);
    expect(granted({ kind: 'bring', id: 'aster' })).toBe(false);
    expect(granted({ kind: 'hunters', count: 1 })).toBe(true);
    expect(granted({ kind: 'hunters', count: 2 })).toBe(false);
    expect(granted({ kind: 'few_deer', most: 3 }, { herd: 0, mostDeer: 3 })).toBe(true);
    expect(granted({ kind: 'few_deer', most: 3 }, { herd: 0, mostDeer: 4 })).toBe(false);
    expect(granted({ kind: 'no_cull', animals: 2 })).toBe(true);
    expect(granted({ kind: 'no_cull', animals: 2 }, { culls: 1 })).toBe(false);
    expect(granted({ kind: 'no_cull', animals: 3 })).toBe(false);
    expect(granted({ kind: 'group', group: 'bird', count: 1 })).toBe(false);
  });

  it('counts only once the game is over', () => {
    const { board, state } = nearEnd({ kind: 'bring', id: 'owl' });
    expect(wishOf(board, state)!.met).toBe(true);
    const after = play(board, state, end);
    expect(state.wished).toBe(false);
    expect(totalOf(board, after) - totalOf(board, state)).toBe(WISH_BONUS);
  });

  it('remembers that the herd was reduced', () => {
    const wish: Wish = { kind: 'no_cull', animals: 1 };
    const { board, state } = nearEnd(wish, { herd: 4, effort: CULL_COST });
    expect(play(board, play(board, state, { type: 'cull' }), end).wished).toBe(false);
  });
});

describe('silhouettes', () => {
  it('exist for every kind of species in the data', () => {
    for (const form of new Set([...Object.keys(FORM_ICONS), ...species.map(s => s.form)])) expect(shapes[shapeFor(form)], form).toBeDefined();
    expect([shapeFor('rabbit'), shapeFor('dove'), shapeFor('grass')]).toEqual(['mammal', 'songbird', 'grass']);
  });
});

describe('longer answers to deer and floods', () => {
  const state = at(0, { patch: ['oak', 'aster'], count: {}, herd: 5, effort: 20 });

  it('keeps deer off everything behind a brush wall, until it rots', () => {
    let next = play(small, state, { type: 'wall' });
    expect(next).toMatchObject({ effort: 20 - WALL_COST, wallUntil: WALL_TURNS, herd: 5 });
    expect(canDo(small, next, { type: 'wall' })).toBe(false);
    for (let turn = 0; turn < WALL_TURNS; turn++) {
      expect(eatenNext(small, next)).toEqual([]);
      next = play(small, next, end);
    }
    expect(next.news).toContain('The brush wall has rotted away.');
    expect(eatenNext(small, next)).not.toEqual([]);
  });

  it('keeps the herd small for good with a yearly hunt, which counts as reducing it', () => {
    let next = play(small, state, { type: 'hunt' });
    expect(next).toMatchObject({ effort: 20 - HUNT_COST, isHunted: true, culls: 1 });
    expect(canDo(small, next, { type: 'hunt' })).toBe(false);
    for (let turn = 0; turn < 8; turn++) next = play(small, next, end);
    expect(next.herd).toBeLessThanOrEqual(HUNT_KEEPS);
  });

  it('stops a flood with enough kinds of bank-holding plants, and keeps the bonus', () => {
    const banks = ['willow', 'birch', 'buttonbush'].slice(0, LIVING_BANK);
    const dry = { habitat: ['forest' as const] };
    const board: Board = {
      ...small, setback: SETBACKS.flood, browsed: new Map(),
      speciesById: new Map([
        ...[...small.speciesById].map(([id, s]) => [id, { ...s, ...dry }] as const),
        ...banks.map(id => [id, makeSpecies(id, 'tree', { habitat: ['streamside'], holds_banks: true })] as const),
      ]),
    };
    const before = at(board.setbackStrikes - 1, { patch: ['oak', 'vole', ...banks.slice(1)], effort: PROTECT_COST });
    expect(wouldBeHit(board, before, 'oak')).toBe(true);

    const banked = { ...before, patch: [...before.patch, banks[0]] };
    expect(wouldBeHit(board, banked, 'oak')).toBe(false);
    expect(canDo(board, banked, { type: 'protect' }), 'nothing left to pay for').toBe(false);
    const after = play(board, banked, end);
    expect(after.patch).toContain('oak');
    expect(after.held).toBe(true);
  });

  it('has enough bank holders in the deck to build a living bank', () => {
    const holders = deck.species.filter(id => species.find(s => s.id === id)?.holds_banks);
    expect(holders.length).toBeGreaterThanOrEqual(2 * LIVING_BANK);
  });
});
