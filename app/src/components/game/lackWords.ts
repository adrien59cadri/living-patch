import { groundNote, lackOf, nameOf } from '../../lib/game';
import type { Board, GameState } from '../../lib/game';

/** What an animal is still waiting for, in a few words */
export function lackWords(board: Board, state: GameState, id: string): string | null {
  const lack = lackOf(board, state, id);
  if (!lack) return null;
  if (lack.kind === 'invader') return `Kept out by ${nameOf(board, lack.id)}`;
  if (lack.kind === 'ground') return groundNote(board, state, id);
  if (lack.kind === 'food') return `More food: ${lack.have} of ${lack.takes}`;
  const [first, ...more] = lack.need.providers;
  return `Needs ${nameOf(board, first)}${more.length > 0 ? ` or ${more.length} other${more.length === 1 ? '' : 's'}` : ''}`;
}
