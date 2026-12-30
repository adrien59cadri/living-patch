import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn } from '../decks';
import { movesOnNext, play, startGame } from '../game';
import { canDo } from '../prices';
import type { Board, GameState } from '../board';
import { isOpenLife, isWoody } from '../land';

const { species, symbiosis, decks } = buildIndexes([basePack]);

/** Adds what it can, and ends the turn */
function* turnsOf(board: Board, until: number): Generator<GameState> {
  let state = startGame(board);
  while (state.turn < until) {
    yield state;
    const id = state.row.find(card => canDo(board, state, { type: 'add', id: card }));
    if (id) state = play(board, state, { type: 'add', id });
    const next = play(board, state, { type: 'end' });
    state = next === state ? play(board, state, { type: 'goOn' }) : next;
  }
}

describe('the cards of a long game', () => {
  it.each(decks.map(d => [d.id, d] as const))('always hold a plant while there are any: %s', (_, deck) => {
    // The last few once had none for a turn, after the land or the water changed
    for (const seed of ['a', 'b', ...Array.from({ length: 20 }, (_, i) => `long-q${i}`)]) {
      const board = longGameIn(deck, species, symbiosis, seed)!;
      for (const state of turnsOf(board, 30)) {
        const isPlant = (id: string) => !board.needs.has(id);
        if (state.deck.some(isPlant)) expect(state.row.some(isPlant), `${seed}, turn ${state.turn}`).toBe(true);
      }
    }
  });

  it('are not mostly trees in the Meadow, which has enough grass and flowers', () => {
    const board = longGameIn(decks.find(d => d.id === 'meadow')!, species, symbiosis, 'a')!;
    const kinds = [...board.start, ...board.deck].map(id => board.speciesById.get(id)!).filter(s => !board.needs.has(s.id));
    expect(kinds.filter(isOpenLife).length).toBeGreaterThanOrEqual(10);
    for (const state of turnsOf(board, 15)) expect(state.row.filter(id => isWoody(board.speciesById.get(id)!)).length).toBeLessThanOrEqual(2);
  });

  it('all move on in time when none is added', () => {
    const board = longGameIn(decks[0], species, symbiosis, 'a')!;
    let state = startGame(board);
    const first = state.row;
    for (let i = 0; i < 8; i++) {
      expect(movesOnNext(board, state)).not.toBeNull();
      state = play(board, state, { type: 'end' });
    }
    const { wish } = state.long!;
    expect(state.row.filter(id => first.includes(id) && !(wish.kind === 'bring' && wish.id === id))).toEqual([]);
  });
});
