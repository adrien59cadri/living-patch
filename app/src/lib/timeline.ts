import { play, startGame } from './game';
import type { Board, GameState, Move } from './board';

/**
 * A game as the list of its moves, and a place in that list. Undo, redo, watching a replay and playing
 * on from an earlier turn are all the same thing: moving that place. The state after each move is kept,
 * so going anywhere is instant, and only the moves need to be saved.
 */
export interface Timeline {
  moves: readonly Move[];
  /** states[i] is the game after i moves, so there is one more than there are moves */
  states: readonly GameState[];
  /** How many moves have been made at the place being looked at */
  at: number;
}

/** From saved moves, at the end. Null when they do not fit the board, as after a change of rules. */
export function timelineOf(board: Board, moves: readonly Move[]): Timeline | null {
  const states = [startGame(board)];
  for (const move of moves) {
    const before = states[states.length - 1];
    const next = play(board, before, move);
    if (next === before) return null;
    states.push(next);
  }
  return { moves, states, at: moves.length };
}

export const stateAt = (line: Timeline): GameState => line.states[line.at];
/** The moves made so far, without those that could be redone */
export const movesTo = (line: Timeline): Move[] => line.moves.slice(0, line.at);
export const canUndo = (line: Timeline) => line.at > 0;
export const canRedo = (line: Timeline) => line.at < line.moves.length;
export const goTo = (line: Timeline, at: number): Timeline => ({ ...line, at: Math.max(0, Math.min(line.moves.length, at)) });

/** Makes a move from this place. Whatever came after it is gone. Null when the move is not allowed. */
export function makeMove(board: Board, line: Timeline, move: Move): Timeline | null {
  const before = stateAt(line);
  const next = play(board, before, move);
  if (next === before) return null;
  return { moves: [...movesTo(line), move], states: [...line.states.slice(0, line.at + 1), next], at: line.at + 1 };
}
