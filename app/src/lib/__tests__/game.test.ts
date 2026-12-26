import { describe, expect, it } from 'vitest';
import {
  AWAY_COST, BLIGHT_STRIKES, COST_PER_STEP, EFFORT_PER_TURN, HELD_BONUS, INVADER_ARRIVES, STARTING_EFFORT, TURNS, buildBoard, buildPuzzle, canAdd, chainSteps, costOf, dailySeed, isOver, isPlant, play, replay, scoreOf, starsFor, startGame, unlockedBy, unmetNeeds,
} from '../game';
import type { Board, GameState, Move } from '../game';
import { SETTINGS } from '../settings';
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
  invader: null,
};
const at = (turn: number, over: Partial<GameState> = {}): GameState => ({ ...startGame(small), turn, ...over });

describe('rules', () => {
  it('lets an animal in only when its food is there', () => {
    let state = startGame(small);
    expect(canAdd(small, state, 'vole')).toBe(false);
    expect(play(small, state, { type: 'add', id: 'vole' })).toBe(state);
    for (const id of ['oak', 'vole', 'owl']) {
      while (!canAdd(small, state, id)) state = play(small, state, { type: 'wait' });
      state = play(small, state, { type: 'add', id });
    }
    expect(state.patch).toEqual(['aster', 'oak', 'vole', 'owl']);
  });

  it('says which waiting animals a card would let in', () => {
    expect(unlockedBy(small, startGame(small), 'oak')).toEqual(['vole']);
  });

  it('scores food chains, links and threatened species', () => {
    // Vole 2 + owl 5, two links, one threatened species for 2
    expect(scoreOf(small, ['oak', 'vole', 'owl'])).toEqual({ species: 3, chain: 7, links: 2, threatened: 1, held: false, total: 11 });
    expect(scoreOf(small, ['oak', 'aster']).total).toBe(0);
  });

  it('counts steps up the food chain, even when two animals eat each other', () => {
    expect([...chainSteps(small, ['oak', 'vole', 'owl']).values()]).toEqual([0, 1, 2]);
    const circle = { ...small, needs: new Map([...small.needs, ['vole', [{ kind: 'food' as const, phrase: '', providers: ['oak', 'owl'] }]]]) };
    expect(chainSteps(circle, ['oak', 'vole', 'owl']).get('owl')).toBe(2);
  });

  it('gives a bonus when the blight strikes and no animal leaves', () => {
    const board = { ...small, needs: new Map([...small.needs, ['vole', [{ kind: 'food' as const, phrase: '', providers: ['oak', 'aster'] }]]]) };
    const next = play(board, at(BLIGHT_STRIKES - 1, { patch: ['aster', 'oak', 'vole'] }), { type: 'swap' });
    expect(next).toMatchObject({ held: true });
    expect(next.patch).toContain('vole');
    expect(scoreOf(board, next.patch, true).total).toBe(scoreOf(board, next.patch).total + HELD_BONUS);
  });

  it('takes the most used plant in the blight, then whatever depended on it', () => {
    const next = play(small, at(BLIGHT_STRIKES - 1, { patch: ['aster', 'oak', 'vole', 'owl'] }), { type: 'swap' });
    expect(next.patch).toEqual(['aster']);
    expect(next.lost.map(l => l.id)).toEqual(['oak', 'vole', 'owl']);
    expect(next.held).toBe(false);
  });

  it('brings an invader that can be pulled out before it does harm', () => {
    const board = { ...small, invader: { species: small.speciesById.get('vine')!, targets: ['aster'] } };
    const invaded = play(board, at(INVADER_ARRIVES - 1), { type: 'swap' });
    expect(invaded).toMatchObject({ invaderPresent: true, patch: ['aster'] });
    expect(play(board, invaded, { type: 'pull' })).toMatchObject({ invaderPresent: false, patch: ['aster'] });
    expect(play(board, invaded, { type: 'swap' }).patch).toEqual([]);
  });

  it('replays saved moves, and refuses ones that no longer fit', () => {
    const state = replay(small, [{ type: 'add', id: 'oak' }, { type: 'add', id: 'vole' }]);
    expect(state).toMatchObject({ turn: 2, patch: ['aster', 'oak', 'vole'] });
    expect(replay(small, [{ type: 'add', id: 'vole' }])).toBeNull();
  });

  it('stops after the last turn', () => {
    const done = at(TURNS);
    expect(play(small, done, { type: 'swap' })).toBe(done);
  });
});

describe('boards built from the real data', () => {
  it('are the same for the same day and differ between days', () => {
    expect(boardFor('2026-05-01').deck).toEqual(boardFor('2026-05-01').deck);
    expect(boardFor('2026-05-01').deck).not.toEqual(boardFor('2026-05-02').deck);
    expect(dailySeed(new Date(2026, 0, 5))).toBe('2026-01-05');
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
        const move: Move = id && state.turn % 4 !== 3 ? { type: 'add', id } : { type: 'swap' };
        state = play(board, state, move);
        expect(state.patch.filter(p => unmetNeeds(board, state.patch, p).length > 0)).toEqual([]);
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
      expect(goal.best).toBeGreaterThanOrEqual(28);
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

  it('is paid when the species is added, and waiting saves up for it', () => {
    let state = startGame(small);
    state = play(small, state, { type: 'add', id: 'oak' });
    expect(state.effort).toBe(STARTING_EFFORT - 1 + EFFORT_PER_TURN);
    state = play(small, state, { type: 'add', id: 'vole' });
    state = { ...state, effort: 1 };
    expect(canAdd(small, state, 'owl')).toBe(false);
    expect(play(small, state, { type: 'add', id: 'owl' })).toBe(state);
    const row = state.row;
    while (!canAdd(small, state, 'owl')) state = play(small, state, { type: 'wait' });
    expect(state.row).toEqual(row);
    expect(play(small, state, { type: 'add', id: 'owl' }).patch).toContain('owl');
  });
});
