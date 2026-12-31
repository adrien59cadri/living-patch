import { fitWords } from '../../lib/habitatSteps';
import { lackOf } from '../../lib/arrivals';
import { groundNote, nameOf } from '../../lib/ground';
import { growsIn, waitsFor } from '../../lib/slow';
import type { Board, GameState } from '../../lib/board';

/** What an animal is still waiting for, in a few words */
export function lackWords(board: Board, state: GameState, id: string): string | null {
  const lack = lackOf(board, state, id);
  if (!lack) return null;
  if (lack.kind === 'bank_trees') return `Thriving bank trees: ${lack.have} of 3`;
  if (lack.kind === 'invader') return `Kept out by ${nameOf(board, lack.id)}`;
  if (lack.kind === 'ground') return fitWords(board, state, id)?.note ?? groundNote(board, state, id);
  if (lack.kind === 'food') return `More food: ${lack.have} of ${lack.takes}`;
  const young = waitsFor(state, lack.need.providers);
  if (young) return `In ${growsIn(state, young)} turn${growsIn(state, young) === 1 ? '' : 's'}, once ${nameOf(board, young)} is grown`;
  const [first, ...more] = lack.need.providers;
  return `Needs ${nameOf(board, first)}${more.length > 0 ? ` or ${more.length} other${more.length === 1 ? '' : 's'}` : ''}`;
}
