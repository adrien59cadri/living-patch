import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../decks';
import { play, startGame } from '../game';
import { countOf } from '../ground';
import { COMES_AT, NEW_ANIMALS } from '../numbers';
import { foodFor } from '../population';
import type { GameState, Move } from '../board';
import { feedsOnOffer, settlingOf, stepOf, youngSince, youngWords } from '../settling';
import { historyOf } from '../turns';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const board = wildGameIn(decks[0], species, symbiosis, 'long-abcde')!;

/** Every state of a game in which each plant that fits is planted */
function playOn(turns: number) {
  const moves: Move[] = [];
  const states: GameState[] = [startGame(board)];
  const go = (move: Move) => {
    const [now] = states.slice(-1);
    const next = play(board, now, move);
    if (next === now) return false;
    moves.push(move);
    states.push(next);
    return true;
  };
  for (let t = 0; t < turns; t++) {
    while (states[states.length - 1].row.some(id => go({ type: 'add', id })));
    if (!go({ type: 'end' })) break;
  }
  return { moves, states };
}

describe('how animals settle in', () => {
  const { moves, states } = playOn(12);
  const ends = states.flatMap((after, i) => (i > 0 && moves[i - 1].type === 'end' ? [{ before: states[i - 1], after }] : []));

  it('goes from a ready home to here to raising young', () => {
    let came = 0;
    for (const { before, after } of ends) {
      for (const id of after.patch.filter(id => board.needs.has(id) && !before.patch.includes(id))) {
        came++;
        expect(stepOf(board, after, id)).toBe('here');
      }
      for (const id of youngSince(board, before, after)) {
        expect([stepOf(board, before, id), stepOf(board, after, id)]).toEqual(['here', 'breeding']);
        expect(countOf(board, after, id)).toBeGreaterThan(NEW_ANIMALS);
      }
    }
    expect(came).toBeGreaterThan(3);
    expect(ends.some(({ before, after }) => youngSince(board, before, after).length > 0)).toBe(true);
  });

  it('counts each animal of the patch once', () => {
    for (const state of states) {
      const { here, breeding } = settlingOf(board, state);
      expect([...here, ...breeding].sort()).toEqual(state.patch.filter(id => board.needs.has(id)).sort());
    }
  });

  it('says how much food young still take, as it is enough to come and too little to breed', () => {
    const start = states[states.length - 1];
    const id = settlingOf(board, start).breeding.find(p => board.needs.get(p)!.some(n => n.kind === 'food'))!;
    const foods = board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers);
    const food = start.patch.filter(p => foods.includes(p));
    const withFood = (n: number): GameState => ({ ...start, count: { ...start.count, [id]: NEW_ANIMALS, ...Object.fromEntries(food.map((f, i) => [f, i === 0 ? n - food.length + 1 : 1])) } });
    const poor = withFood(COMES_AT);
    expect(foodFor(board, poor, id)).toBe(COMES_AT);
    expect(youngWords(board, poor, id)).toBe('Food for young: 4 of 6');
    expect(youngWords(board, withFood(6), id)).toBe('Young next turn');
    for (const f of feedsOnOffer(board, poor, id)) expect(poor.row).toContain(f);
  });

  it('is told in the story, only where animals come by themselves', () => {
    const { beats } = historyOf(board, moves);
    expect(beats.filter(b => b.title.endsWith('has young'))).toHaveLength(ends.flatMap(({ before, after }) => youngSince(board, before, after)).length);
    const cards = longGameIn(decks[0], species, symbiosis, 'long-abcde')!;
    expect(historyOf(cards, Array<Move>(8).fill({ type: 'end' })).beats.filter(b => b.title.endsWith('has young'))).toEqual([]);
  });
});
