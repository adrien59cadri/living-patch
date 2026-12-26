import { describe, expect, it } from 'vitest';
import { COME_AT_ONCE, NEARBY, WILD_EFFORT_PER_TURN, canAdd, incomeOf, lackOf, nearbyOf, play, replay, startGame } from '../game';
import type { GameState, Move } from '../game';
import { wildGameIn } from '../decks';
import { historyOf } from '../turns';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const end: Move = { type: 'end' };

describe.each(decks.map(deck => [deck.id, deck] as const))('where animals come by themselves, in %s', (_, deck) => {
  const board = wildGameIn(deck, species, symbiosis, 'arrivals')!;
  const isAnimal = (id: string) => board.needs.has(id);
  const states: GameState[] = [startGame(board)];
  const moves: Move[] = [];
  for (let turn = 0; turn < 25; turn++) {
    let state = states[states.length - 1];
    const step = (move: Move) => { state = play(board, state, move); states.push(state); moves.push(move); };
    const card = state.row.find(id => canAdd(board, state, id));
    if (card) step({ type: 'add', id: card });
    step(end);
  }

  it('deals only plants, and keeps a few animals nearby', () => {
    for (const state of states) {
      expect(state.row.filter(isAnimal)).toEqual([]);
      expect(nearbyOf(board, state)).toHaveLength(NEARBY);
    }
  });

  it('lets in the animals that lack nothing, a few at a time', () => {
    let came = 0;
    moves.forEach((move, i) => {
      const arrived = states[i + 1].patch.filter(id => isAnimal(id) && !states[i].patch.includes(id));
      expect(arrived.length).toBeLessThanOrEqual(move.type === 'end' ? COME_AT_ONCE : 0);
      came += arrived.length;
    });
    expect(came).toBeGreaterThan(3);
  });

  it('never has a species in two places at once', () => {
    for (const { patch, row, deck: pile } of states) {
      const all = [...patch, ...row, ...pile];
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it('says what is missing until an animal can come', () => {
    const start = states[0];
    const [ready, waiting] = [true, false].map(isReady => nearbyOf(board, start).filter(id => (lackOf(board, start, id) === null) === isReady));
    const next = play(board, start, end);
    expect(waiting.length).toBeGreaterThan(0);
    expect(waiting.filter(id => next.patch.includes(id))).toEqual([]);
    expect(ready.slice(0, COME_AT_ONCE).every(id => next.patch.includes(id) || next.lost.some(loss => loss.id === id))).toBe(true);
    expect(incomeOf(board, start)).toBe(WILD_EFFORT_PER_TURN);
  });

  it('plays back the same, and tells of each arrival', () => {
    expect(replay(board, moves)).toEqual(states[states.length - 1]);
    const told = new Set(JSON.stringify(historyOf(board, moves)).match(/[a-z]+_[a-z-]+/g));
    expect(states[states.length - 1].patch.filter(isAnimal).filter(id => !told.has(id))).toEqual([]);
  });
});
