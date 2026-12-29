import { lackOf } from './arrivals';
import { countOf } from './ground';
import { nearbyOf } from './needs';
import { FOOD_EACH, NEW_ANIMALS } from './numbers';
import { birthsOf, foodFor, roomFor } from './population';
import type { Board, GameState } from './board';

/**
 * The three steps of an animal that comes by itself: its home is ready, it is here, it raises young.
 * View only. It is worked out from the numbers that the rules already keep, and changes none of them.
 */
export type Step = 'waiting' | 'ready' | 'here' | 'breeding';

/** Two come. With more than that, young were born here */
const isBreeding = (board: Board, state: GameState, id: string) => countOf(board, state, id) > NEW_ANIMALS;

export function stepOf(board: Board, state: GameState, id: string): Step {
  if (!state.patch.includes(id)) return lackOf(board, state, id) ? 'waiting' : 'ready';
  return isBreeding(board, state, id) ? 'breeding' : 'here';
}

/** What keeps an animal that is here from raising young, in a few words */
export function youngWords(board: Board, state: GameState, id: string): string {
  if (birthsOf(board, state, id) > 0) return 'Young next turn';
  // Room for one more than there are now
  const takes = (countOf(board, state, id) + 1) * FOOD_EACH;
  const have = foodFor(board, state, id);
  return have < takes && roomFor(board, state, id) <= countOf(board, state, id) ? `Food for young: ${have} of ${takes}` : 'No room for young here';
}

/** The animals of the patch by step. Those that only lack food for their young come first, as the player can help them */
export function settlingOf(board: Board, state: GameState): { ready: string[]; here: string[]; breeding: string[] } {
  const animals = state.patch.filter(id => board.needs.has(id));
  const isOnItsWay = (id: string) => Number(birthsOf(board, state, id) > 0);
  return {
    ready: nearbyOf(board, state).filter(id => stepOf(board, state, id) === 'ready'),
    here: animals.filter(id => !isBreeding(board, state, id)).sort((a, b) => isOnItsWay(a) - isOnItsWay(b)),
    breeding: animals.filter(id => isBreeding(board, state, id)),
  };
}

/** Cards on offer that would feed it */
export const feedsOnOffer = (board: Board, state: GameState, id: string): string[] => {
  const foods = new Set(board.needs.get(id)?.filter(n => n.kind === 'food').flatMap(n => n.providers));
  return state.row.filter(other => foods.has(other));
};

/** Those that began to raise young since. They were here before, with no more than had come */
export const youngSince = (board: Board, before: GameState, state: GameState): string[] =>
  state.patch.filter(id => board.needs.has(id) && before.patch.includes(id) && !isBreeding(board, before, id) && isBreeding(board, state, id));
