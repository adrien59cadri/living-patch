/** Nursery, seeds, nest boxes and what one patch can give another. */
import type { Board, GameState } from './board';
import { countOf, isPlant, lacksBox, nameOf } from './ground';
import { missingFor, nearbyOf, risksOf } from './needs';
import { FOOD_EACH, HOLES_HOLD, MOST_SEEDS, NURSERY_GROWS, THRIVING_AT } from './numbers';
import { foodFor, roomFor } from './population';

/** Those that boxes would help now: first a card that lacks a home, then animals here that have food for more */
export function wantBox(board: Board, state: GameState): string[] {
  const homeless = [
    ...[...state.row, ...nearbyOf(board, state)].filter(id => lacksBox(board, state, id) && missingFor(board, state, id).some(n => n.isHome)),
    ...state.patch.filter(id => lacksBox(board, state, id) && risksOf(board, state, id).some(n => n.kind === 'home')),
  ];
  const crowded = state.patch.filter(id => !homeless.includes(id) && lacksBox(board, state, id) && countOf(board, state, id) >= HOLES_HOLD && Math.floor(foodFor(board, state, id) / FOOD_EACH) > HOLES_HOLD);
  return [...homeless, ...crowded];
}

/** The plants a nursery can raise: those of the patch, not ones that came over by themselves */
export const raisable = (board: Board, state: GameState): string[] =>
  state.patch.filter(id => isPlant(board.speciesById.get(id)!) && !board.comers?.includes(id));

/** What the nursery raises next: the chosen plant while it is here with room, or else the scarcest with room */
export function raisedNext(board: Board, state: GameState): string | undefined {
  if (!state.long?.hasNursery) return undefined;
  const withRoom = raisable(board, state).filter(id => countOf(board, state, id) < roomFor(board, state, id));
  const { raises } = state.long;
  if (raises && withRoom.includes(raises)) return raises;
  const scarce = withRoom.sort((a, b) => countOf(board, state, a) - countOf(board, state, b));
  if (!board.valleyTrial || scarce.length < 2) return scarce[0];
  const pool = scarce.slice(0, 3).filter(id => id !== state.long!.lastRaised);
  return pool[state.turn % pool.length];
}

/** How the news of work that others do for the player begins. The story of a game is told from it */
export const HELPERS_DID = { nursery: 'Your nursery planted out', crew: 'Your trained volunteers pulled out', mow_plan: 'A third of the field was mown' } as const;

/** The nursery plants out young ones */
export function raise(board: Board, state: GameState): GameState {
  const id = raisedNext(board, state);
  if (!id) return state;
  if (board.valleyTrial) state = { ...state, long: { ...state.long!, lastRaised: id } };
  const count = Math.min(roomFor(board, state, id), countOf(board, state, id) + NURSERY_GROWS);
  return { ...state, count: { ...state.count, [id]: count }, news: [...state.news, `${HELPERS_DID.nursery} ${count - countOf(board, state, id)} ${nameOf(board, id)}.`] };
}

/** Once it has taken root, a patch can help another */
export const canHelp = (state: Pick<GameState, 'long'>) => (state.long?.chapter ?? 1) > 1;
/** Seed is only taken where there is plenty of a plant */
export const canGiveSeed = (board: Board, state: GameState, id: string) =>
  !board.standsAlone && canHelp(state) && state.patch.includes(id) && isPlant(board.speciesById.get(id)!) && countOf(board, state, id) >= THRIVING_AT
  && (state.long!.seeds ?? []).length < MOST_SEEDS && !state.long!.seeds?.includes(id);
