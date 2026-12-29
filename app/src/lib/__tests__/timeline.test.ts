import { describe, expect, it } from 'vitest';
import { replay, startGame } from '../game';
import { canAdd } from '../prices';
import type { Move } from '../board';
import { movesOf } from '../points';
import { canRedo, canUndo, goTo, makeMove, movesTo, stateAt, timelineOf } from '../timeline';
import { longGameIn } from '../decks';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

const { species, symbiosis, decks: [deck] } = buildIndexes([basePack]);
const board = longGameIn(deck, species, symbiosis, 'timeline')!;
const end: Move = { type: 'end' };

describe('timeline', () => {
  let line = timelineOf(board, [])!;
  for (let i = 0; i < 12; i++) {
    const card = stateAt(line).row.find(id => canAdd(board, stateAt(line), id));
    line = makeMove(board, line, i % 2 === 0 && card ? { type: 'add', id: card } : end)!;
  }

  it('has the state after every move', () => {
    expect(line.states).toHaveLength(line.moves.length + 1);
    line.states.forEach((state, at) => expect(state).toEqual(replay(board, movesTo(goTo(line, at)))));
    expect(timelineOf(board, line.moves)).toEqual(line);
  });

  it('goes back to the start and forward to the end', () => {
    const start = goTo(line, -5);
    expect(stateAt(start)).toEqual(startGame(board));
    expect([canUndo(start), canRedo(start)]).toEqual([false, true]);
    const last = goTo(start, 99);
    expect(last).toEqual(line);
    expect([canUndo(last), canRedo(last)]).toEqual([true, false]);
  });

  it('drops what came later when another move is made', () => {
    const next = makeMove(board, goTo(line, 4), end)!;
    expect(next.moves).toEqual([...line.moves.slice(0, 4), end]);
    expect(next.states).toHaveLength(6);
    expect(canRedo(next)).toBe(false);
  });

  it('refuses moves that are not allowed', () => {
    expect(makeMove(board, line, { type: 'add', id: 'nothing' })).toBeNull();
    expect(timelineOf(board, [{ type: 'add', id: 'nothing' }])).toBeNull();
  });

  it('gives the game log the same lines as playing again would', () => {
    expect(movesOf(board, line.moves, 5, line.states)).toEqual(movesOf(board, line.moves, 5));
  });
});
