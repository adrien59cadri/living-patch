import { describe, expect, it } from 'vitest';
import { shortCodeIn } from '../debugLog';
import { COME_AT_ONCE, NEARBY, canDo, canMoreCome, WILD_EFFORT_PER_TURN, canAdd, incomeOf, lackOf, nearbyOf, play, replay, startGame } from '../game';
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
      const arrived = states[i + 1].patch.filter(id => isAnimal(id) && !states[i].patch.includes(id) && !board.comers?.includes(id));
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

describe('when nobody nearby can come', () => {
  // A player's game: every plant was used by turn 22, and from turn 29 the same four animals waited for what could not come
  const code = 'Short code: pennypack/wild/long-aeuwd/6/a4a3a3a3e3hep0e3verep0ep1a0ea2a2ea2a4ea2a4a4a4a0a0erea0a4ea4a3ea3a3ea3a4ea4a4ea4a3ea3ea0a2a0a0p3e3vep3e2p4evep3e2p4e2p5p3e2p4erep5p3e2p6p4e2p5p3e2p6p4';
  const boardOf = (c: { place: string; seed: string; rules?: number }) => wildGameIn(decks.find(d => d.id === c.place)!, species, symbiosis, c.seed, c.rules);

  it('lets the player look for others, even without a card left', () => {
    const game = shortCodeIn(code, boardOf)!;
    const board = boardOf(game)!;
    const stuck = replay(board, game.moves)!;
    expect(stuck.row).toEqual([]);
    expect(nearbyOf(board, stuck).filter(id => lackOf(board, stuck, id) === null)).toEqual([]);
    expect(canMoreCome(board, stuck)).toBe(true);
    let state = stuck;
    for (let i = 0; i < 6 && !nearbyOf(board, state).some(id => lackOf(board, state, id) === null); i++) state = play(board, state, { type: 'swap' });
    const next = play(board, state, end);
    expect(next.patch.filter(id => board.needs.has(id) && !stuck.patch.includes(id)).length).toBeGreaterThan(0);
  });

  it('makes way, after a turn without arrivals, for an animal that can', () => {
    let turns = 0;
    for (const seed of ['a', 'b', 'c', 'd']) {
      const board = wildGameIn(decks[0], species, symbiosis, seed)!;
      let state = startGame(board);
      while (state.turn < 30) {
        const card = state.row.find(id => canDo(board, state, { type: 'add', id }));
        const before = card ? play(board, state, { type: 'add', id: card }) : state;
        const after = play(board, before, end);
        const came = after.patch.some(id => board.needs.has(id) && !before.patch.includes(id));
        const isReady = (id: string) => board.needs.has(id) && lackOf(board, after, id) === null;
        if (!came && after.deck.some(isReady)) {
          expect(nearbyOf(board, after).some(isReady), `turn ${after.turn} of ${seed}`).toBe(true);
          turns++;
        }
        state = after;
      }
    }
    expect(turns).toBeGreaterThan(0);
  });
});
