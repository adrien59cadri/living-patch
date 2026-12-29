import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../decks';
import { comersOf } from '../arrivals';
import { play, startGame } from '../game';
import type { Board, GameState } from '../board';
import { MEADOW } from '../water';

const { species, symbiosis, decks, speciesById } = buildIndexes([basePack]);
const pond = decks.find(d => d.id === 'beaver_pond')!;
const ALGAE = 'plant_green-algae';
const dealt = (b: Board) => [...b.start, ...b.deck, ...b.chapters!.flatMap(c => c.brings)];
/** Ends turns without deer, invaders or a setback, and does nothing else */
const wait = (board: Board, turns: number, state = startGame(board)): GameState => {
  for (let i = 0; i < turns; i++) state = play(board, { ...state, herd: 0, long: { ...state.long!, strikes: 999 } }, { type: 'end' });
  return state;
};
const calm = (board: Board): Board => ({ ...board, invaders: [] });

describe('what comes over from the neighbors', () => {
  for (const [name, make] of [['a long game', longGameIn], ['let them come', wildGameIn]] as const) {
    it(`takes no card, and brings fish without a move: ${name}`, () => {
      for (const seed of ['a', 'b', 'c']) {
        const board = calm(make(pond, species, symbiosis, seed)!);
        expect(board.comers!.length).toBeGreaterThan(8);
        expect(dealt(board).filter(id => board.comers!.includes(id))).toEqual([ALGAE]);
        let state = startGame(board);
        const visitors = new Set<string>();
        for (let i = 0; i < 20; i++) {
          const repaired = play(board, state, { type: state.store!.leak ? 'mend' : 'build' });
          state = wait(board, 1, repaired);
          for (const id of state.patch) if (id.startsWith('fish_')) visitors.add(id);
        }
        expect(visitors.size, seed).toBeGreaterThan(0);
      }
    });
  }

  it('comes one a turn, and says from where', () => {
    const board = calm(longGameIn(pond, species, symbiosis, 'a')!);
    let state = startGame(board);
    for (let i = 0; i < 5; i++) {
      const [next] = comersOf(board, state).ready;
      const after = wait(board, 1, state);
      expect(after.patch.filter(id => !state.patch.includes(id))).toEqual(next ? [next] : []);
      expect(after.news.some(n => /came by itself, .* from (the creek|ponds nearby)/.test(n))).toBe(!!next);
      state = after;
    }
  });

  it('never turns into a card, not even after a dam break', () => {
    for (const make of [longGameIn, wildGameIn]) {
      const lost = ['a', 'h', 'n'].map(seed => {
        const board = make(pond, species, symbiosis, seed)!;
        let state = startGame(board);
        for (let i = 0; i < 40; i++) {
          state = play(board, state, { type: 'end' });
          expect([...state.row, ...state.deck].filter(id => board.comers!.includes(id))).toEqual([]);
        }
        return state.lost.some(l => board.comers!.includes(l.id));
      });
      // Or this would show nothing
      expect(lost).toContain(true);
    }
  });

  it('waits for water, and comes back after a loss only now and then', () => {
    const board = calm(longGameIn(pond, species, symbiosis, 'a')!);
    const start = startGame(board);
    expect(comersOf(board, { ...start, water: MEADOW }).ready.filter(id => id.startsWith('fish_') || id === ALGAE)).toEqual([]);
    const [next] = comersOf(board, start).ready;
    const others = board.comers!.filter(id => id !== next && id !== ALGAE);
    const only: Board = { ...board, comers: [next, ALGAE] };
    expect(others.length).toBeGreaterThan(0);
    let state: GameState = { ...start, turn: 1, lost: [{ id: next, reason: 'left', turn: 1 } as GameState['lost'][number]] };
    const came: number[] = [];
    for (let i = 0; i < 6; i++) {
      const after = wait(only, 1, state);
      if (after.patch.includes(next) && !state.patch.includes(next)) came.push(i);
      state = after;
    }
    expect(came).toHaveLength(1);
    expect(came[0]).toBeGreaterThan(0);
  });

  it('is left out of places without neighbors', () => {
    for (const deck of decks.filter(d => d !== pond)) expect(longGameIn(deck, species, symbiosis, 'a')!.comers).toBeUndefined();
    for (const id of pond.neighbors!.flatMap(n => n.species)) expect(speciesById.get(id)!.arrives, id).toBeDefined();
  });
});
