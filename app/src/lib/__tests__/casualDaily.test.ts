import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, puzzleIn } from '../decks';
import { breedsAt, canDo, costOf, isOver, lostNext, play, startGame, starsFor, totalOf } from '../game';
import type { Board, GameState } from '../game';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const DAYS = ['2027-03-02', '2027-03-05', '2027-03-08', '2027-03-11', '2027-03-14', '2027-03-17'];

/** Someone who adds what fits, looks at what is about to be lost, and pulls a weed, but never deals with the deer */
function playCasually(board: Board): GameState {
  let state = startGame(board);
  while (!isOver(state)) {
    const weed = Object.keys(state.cover).find(id => canDo(board, state, { type: 'pull', id }));
    if (weed) state = play(board, state, { type: 'pull', id: weed });
    for (let i = 0; i < 5; i++) {
      const [pick] = state.row.filter(id => canDo(board, state, { type: 'add', id })).map(id => {
        const next = play(board, state, { type: 'add', id });
        return { id, losses: lostNext(board, next).length, total: totalOf(board, next), cost: costOf(board, state, id).total };
      }).sort((a, b) => a.losses - b.losses || b.total - a.total || a.cost - b.cost);
      if (!pick) break;
      state = play(board, state, { type: 'add', id: pick.id });
    }
    state = play(board, state, { type: 'end' });
  }
  return state;
}

describe('a daily patch', () => {
  it.each(decks.map(d => [d.name, d] as const))('in %s gives a casual player a star on most days', (_, deck) => {
    const stars = DAYS.map(day => {
      const { board, goal } = puzzleIn(deck, species, symbiosis, day)!;
      return starsFor(goal, totalOf(board, playCasually(board)));
    });
    expect(stars.filter(n => n > 0).length).toBeGreaterThanOrEqual(4);
  }, 60000);

  it('has deer that breed slower than in a long game', () => {
    const [daily, long] = [puzzleIn(decks[0], species, symbiosis, DAYS[0])!.board, longGameIn(decks[0], species, symbiosis, 'a')!];
    expect(breedsAt(daily)).toBeGreaterThan(2 * breedsAt(long));
  });

  it('never offers rats, house mice or other species that do not belong here', () => {
    for (const deck of decks) {
      const { board } = puzzleIn(deck, species, symbiosis, DAYS[1])!;
      expect(board.deck.filter(id => board.speciesById.get(id)!.status)).toEqual([]);
    }
  });
});
