import { describe, expect, it } from 'vitest';
import {
  AWAY_COST, COST_PER_STEP, COVER_POINTS, CULL_COST, CULL_SIZE, EFFORT_PER_TURN, FENCE_COST, HELD_BONUS, HERD_GROWS_EVERY, INVADERS_ARRIVE, MOST_COVER, PROTECT_COST,
  KEYSTONE_LINKS, PILLAR_BONUS, PILLAR_LINKS, REGROWS_AFTER, ROOTED, GROWS_IN, MOST_STRENGTH, SETBACK_STRIKES, STARTING_EFFORT, SWAP_COST, TURNS, VOLUNTEER_COST,
  buildBoard, buildPuzzle, canAdd, canDo, chainSteps, costOf, dailySeed, dependOn, eatenNext, hungryNext, isOver, isPlant, lostNext, nameOf, pillarsOf, play, plantsAtRisk, priceOf, replay, scoreOf, setbackTakes, starsFor, startGame, strengthOf,
  WISH_BONUS, totalOf, unlockedBy, unmetNeeds, wishOf, wouldBeHit,
} from '../game';
import type { Board, GameState, Move } from '../game';
import type { Wish } from '../wishes';
import { SETTINGS } from '../settings';
import { SETBACKS } from '../setbacks';
import { GUIDE_CHAIN, GUIDE_START, GUIDE_STEPS, guideBoard, guideStep } from '../guide';
import { risksOf } from '../risks';
import { shapeFor, shapes } from '../silhouettes';
import { FORM_ICONS } from '../designTokens';
import { buildIndexes } from '../../data';
import type { LoadedPack } from '../../data';
import { makeSpecies, makeSymbiosis } from '../../test/fixtures';
import taxaFile from '../../../../pack-tools/taxa.json';
import baseFile from '../../../../pack-tools/packs/0-base.json';

const { species, symbiosis } = buildIndexes([{ ...baseFile, taxa: taxaFile.taxa } as unknown as LoadedPack]);
const boardFor = (seed: string) => buildBoard(species, symbiosis, 'northeast_pa', seed)!;
const SEEDS = Array.from({ length: 40 }, (_, i) => `2026-01-${i}`);

const small: Board = {
  seed: 'x',
  setting: SETTINGS[1],
  speciesById: new Map(
    [makeSpecies('oak', 'tree'), makeSpecies('aster', 'wildflower'), makeSpecies('vole', 'mammal'),
      makeSpecies('owl', 'raptor', { conservation_status: 'EN' }), makeSpecies('vine', 'vine', { status: 'i' })]
      .map(s => [s.id, s]),
  ),
  needs: new Map([
    ['vole', [{ kind: 'food', phrase: 'finds food in', providers: ['oak'] }]],
    ['owl', [{ kind: 'food', phrase: 'finds food in', providers: ['vole'] }]],
  ]),
  links: [{ from: 'vole', to: 'oak', phrase: 'eats seeds of' }, { from: 'owl', to: 'vole', phrase: 'eats' }],
  start: ['aster'],
  deck: ['owl', 'vole', 'oak'],
  invaders: [],
  herd: 0,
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
    expect(scoreOf(small, ['oak', 'vole', 'owl'])).toEqual({ species: 3, chain: 7, links: 2, pillars: 0, threatened: 1, held: false, wished: false, cover: 0, total: 11 });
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
    expect(totalOf(board, next)).toBe(scoreOf(board, next.patch).total + HELD_BONUS);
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
    const invaded = play(board, at(3, { patch: ['aster', 'oak'], strength: {}, effort: 9 }), end);
    expect(invaded).toMatchObject({ cover: { vine: 1 }, patch: ['aster', 'oak'] });
    expect(totalOf(board, invaded)).toBe(-COVER_POINTS);
    expect(canAdd(board, { ...invaded, patch: [], row: ['oak'] }, 'oak')).toBe(false);
    expect(play(board, invaded, pull)).toMatchObject({ cover: {}, turn: 4 });

    // One plant for each step it has spread
    const later = play(board, invaded, end);
    expect(later).toMatchObject({ cover: { vine: 2 }, patch: ['oak'] });
    expect(priceOf(board, later, pull)!).toBeGreaterThan(priceOf(board, invaded, pull)!);
    let state = later;
    for (let i = 0; i < 4; i++) state = play(board, state, end);
    expect(state).toMatchObject({ cover: { vine: MOST_COVER }, patch: [] });
  });

  it('lets a big herd eat what it likes best, unless it is fenced or the herd is reduced', () => {
    const state = at(0, { patch: ['oak', 'aster'], strength: {}, herd: 3, effort: 9 });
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
    expect(play(small, at(HERD_GROWS_EVERY - 1, { herd: 1 }), end).herd).toBe(2);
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

  it('can stop a setback for effort, without the bonus', () => {
    const wet = new Map([...small.speciesById].map(([id, s]) => [id, { ...s, habitat: ['forest'] }]));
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
    const state = replay(small, [{ type: 'add', id: 'oak' }, end, end, { type: 'add', id: 'vole' }]);
    expect(state).toMatchObject({ turn: 2, patch: ['aster', 'oak', 'vole'] });
    expect(replay(small, [{ type: 'add', id: 'vole' }])).toBeNull();
  });

  it('stops after the last turn', () => {
    const done = at(TURNS);
    for (const type of ['swap', 'end'] as const) expect(play(small, done, { type })).toBe(done);
  });
});

describe('boards built from the real data', () => {
  it('are the same for the same day and differ between days', () => {
    expect(boardFor('2026-05-01').deck).toEqual(boardFor('2026-05-01').deck);
    expect(boardFor('2026-05-01').deck).not.toEqual(boardFor('2026-05-02').deck);
    expect(dailySeed(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('bring two different invasive plants and a setback, with time in between, and put something at risk', () => {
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
      [elsewhere, ...species], [...symbiosis, makeSymbiosis('predation', elsewhere.id, ['amphibian_green-frog'])], 'northeast_pa', 'a',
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
        // One without what it needs is on its way out, and a newcomer never is
        for (const p of state.patch.filter(p => unmetNeeds(board, state.patch, p).length > 0)) expect(state.strength[p].missing!.length).toBeGreaterThan(0);
        if (move.type === 'add') expect(unmetNeeds(board, state.patch, move.id)).toEqual([]);
        expect(new Set([...state.row, ...state.deck, ...state.patch]).size)
          .toBe(state.row.length + state.deck.length + state.patch.length);
      }
    }
  });

  it('come with a goal that can be reached but not by adding just anything', () => {
    for (const seed of SEEDS.slice(0, 15)) {
      const { board, goal } = buildPuzzle(species, symbiosis, 'northeast_pa', seed)!;
      expect(board.seed).toBe(seed);
      expect(goal.stars).toEqual([...goal.stars].sort((a, b) => a - b));
      expect(goal.best).toBeGreaterThanOrEqual(60);
      expect(totalOf(board, goal.end)).toBe(goal.best);
      expect(starsFor(goal, goal.best)).toBe(3);
      expect(starsFor(goal, 0)).toBe(0);
    }
    expect(buildPuzzle(species, symbiosis, 'northeast_pa', 'a')).toEqual(buildPuzzle(species, symbiosis, 'northeast_pa', 'a'));
  });

  it('give nothing rather than a broken puzzle when there is too little data', () => {
    expect(buildBoard(species, symbiosis, 'nowhere', 'a')).toBeNull();
  });
});

describe('the cost of a species', () => {
  it('rises up the food chain, and falls when there is more to eat', () => {
    expect(costOf(small, ['aster'], 'oak').total).toBe(1);
    expect(costOf(small, ['oak'], 'vole').total).toBe(1 + COST_PER_STEP);
    // Endangered, so 1 more
    expect(costOf(small, ['oak', 'vole'], 'owl').total).toBe(2 + 2 * COST_PER_STEP);
    const richer: Board = { ...small, needs: new Map([['vole', [{ kind: 'food', phrase: 'finds food in', providers: ['oak', 'aster'] }]]]) };
    expect(costOf(richer, ['oak', 'aster'], 'vole').total).toBe(COST_PER_STEP);
  });

  it('is higher for a species from another kind of land', () => {
    const from = (habitat: string[]) => ({
      ...small, speciesById: new Map([...small.speciesById].map(([id, s]) => [id, { ...s, habitat }])),
    });
    const extra = (board: Board, id: string) => costOf(board, ['aster', 'oak'], id).total - costOf(small, ['aster', 'oak'], id).total;
    expect([extra(from(['pond']), 'oak'), extra(from(['pond']), 'vole')]).toEqual([AWAY_COST.plant, AWAY_COST.animal]);
    expect(extra(from(['pond', 'meadow']), 'vole')).toBe(0);
  });

  it('is paid when the species is added, and ending the turn brings more', () => {
    let state = startGame(small);
    state = play(small, state, { type: 'add', id: 'oak' });
    expect(state.effort).toBe(STARTING_EFFORT - 1);
    state = play(small, { ...state, strength: { oak: { dots: ROOTED, grown: 0 } } }, { type: 'add', id: 'vole' });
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
    for (const [i, move] of [plant, end, end, eater, hunter].entries()) {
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
    // This game has no setback, so nothing may be said to be at risk from one
    expect(risksOf(board, state, GUIDE_START[0]).map(r => r.icon)).toEqual(['🦌']);
    // A bite a turn, then the beaver holds out for as long as it has dots
    let next = play(board, state, end);
    expect(next).toMatchObject({ lost: [], strength: { [GUIDE_START[0]]: { dots: 1 } } });
    while (next.lost.length < GUIDE_START.length) next = play(board, next, end);
    expect(next.lost.map(l => l.id)).toEqual(GUIDE_START);
  });

  it('is left out when its species are not loaded', () => expect(guideBoard([], [])).toBeNull());
});

describe('pillars of the patch', () => {
  const animals = Array.from({ length: PILLAR_LINKS }, (_, i) => `animal${i}`);
  const boardWith = (isKeystone?: true): Board => ({
    ...small,
    speciesById: new Map([makeSpecies('oak', 'tree', { is_keystone: isKeystone }), ...animals.map(id => makeSpecies(id, 'mammal'))].map(s => [s.id, s])),
    needs: new Map(animals.map(id => [id, [{ kind: 'food', phrase: 'finds food in', providers: ['oak'] }]])),
    links: animals.map(id => ({ from: id, to: 'oak', phrase: 'eats seeds of' })),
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

describe('strength', () => {
  const dots = (state: GameState, id: string) => strengthOf(state, id);
  const with_ = (strength: Record<string, number>, over: Partial<GameState> = {}) =>
    at(4, { patch: Object.keys(strength), strength: Object.fromEntries(Object.entries(strength).map(([id, d]) => [id, { dots: d, grown: 0 }])), herd: 0, ...over });
  const calm: Board = { ...small, setbackStrikes: Infinity };
  const after = (state: GameState, turns: number) => Array.from({ length: turns }).reduce<GameState>(s => play(calm, { ...s, herd: state.herd }, end), state);

  it('grows in peace, and only a rooted plant feeds a newcomer', () => {
    const planted = with_({ oak: 1 }, { row: ['vole'], effort: 9 });
    expect(canAdd(calm, planted, 'vole')).toBe(false);
    expect(dots(after(planted, GROWS_IN[0] - 1), 'oak')).toBe(1);
    const rooted = after(planted, GROWS_IN[0]);
    expect(dots(rooted, 'oak')).toBe(ROOTED);
    expect(canAdd(calm, rooted, 'vole')).toBe(true);
    expect(dots(after(planted, GROWS_IN[0] + GROWS_IN[1]), 'oak')).toBe(MOST_STRENGTH);
    expect(dots(after(planted, 12), 'oak')).toBe(MOST_STRENGTH);
  });

  it('shrinks by a dot a bite, and a bite interrupts growing', () => {
    let state = with_({ oak: 3 }, { herd: 3 });
    for (const left of [2, 1]) {
      state = play(calm, state, end);
      expect(dots(state, 'oak')).toBe(left);
      expect(state.news.join()).toContain('was bitten by deer');
    }
    expect(play(calm, state, end).patch).toEqual([]);
  });

  it('lets a settled animal hold out for a turn, and saves it if its food comes back', () => {
    const state = with_({ oak: 1, vole: 3 }, { herd: 3, effort: 9 });
    expect(lostNext(calm, state)).toEqual(['oak']);
    expect(hungryNext(calm, state)).toEqual(['vole']);
    const hungry = play(calm, state, end);
    expect([hungry.patch, dots(hungry, 'vole')]).toEqual([['vole'], 2]);
    const left = play(calm, play(calm, hungry, end), end);
    expect(left.lost.map(l => l.reason)).toEqual(['was eaten by deer', `left: ${nameOf(small, 'oak')} was its last food here`]);
    const helped = play(calm, { ...hungry, herd: 0, row: ['oak'] }, { type: 'add', id: 'oak' });
    expect(after(helped, 3).patch).toEqual(['vole', 'oak']);
  });

  it('makes an animal stronger only when it has two foods', () => {
    const richer: Board = { ...calm, needs: new Map([['vole', [{ kind: 'food', phrase: 'finds food in', providers: ['oak', 'aster'] }]]]) };
    const turns = (state: GameState) => play(richer, play(richer, state, end), end);
    expect(dots(turns(with_({ oak: 2, vole: 1 })), 'vole')).toBe(1);
    expect(dots(turns(with_({ oak: 2, aster: 2, vole: 1 })), 'vole')).toBe(2);
  });

  it('lets a mature plant survive a flood, and earns the bonus only if nothing goes', () => {
    const dry: Board = { ...small, setback: SETBACKS.flood, speciesById: new Map([...small.speciesById].map(([id, s]) => [id, { ...s, habitat: ['forest'] }])) };
    const strike = (oak: number) => ({ ...with_({ oak, vole: 2 }), turn: dry.setbackStrikes - 1 });
    expect([setbackTakes(dry, strike(3)), setbackTakes(dry, strike(2))]).toEqual([[], ['oak']]);
    expect(play(dry, strike(3), end)).toMatchObject({ held: true, patch: ['oak', 'vole'] });
    expect(play(dry, strike(2), end)).toMatchObject({ held: false, patch: ['vole'] });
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
    expect(dependOn(small, state.patch, ['oak'])).toEqual(['vole', 'owl']);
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
    expect([shapeFor('rabbit'), shapeFor('wren'), shapeFor('grass')]).toEqual(['mammal', 'songbird', 'grass']);
  });
});
