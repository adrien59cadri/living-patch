/** Invasive plants and pests: when they come, what they take and what holds them back. */
import type { Board, GameState, Invader } from './board';
import { countOf, isOver, isPlant, likesWetGround } from './ground';
import { BITE, appetiteOf, biteOf, eatenNext } from './herd';
import { LONG_INVADER_EVERY, MIX_KINDS, PEST_BITE, RUNAWAY_BITE, THRIVING_AT } from './numbers';
import { strippedNext } from './population';
import { WEED_INTERVAL } from './stepBack';
import { MARSH } from './water';

/** The turn after which an invader comes next, or null when it won't */
export function nextArrival({ arrives, every }: Invader, turn: number): number | null {
  if (arrives > turn) return arrives;
  return every ? arrives + every * (Math.floor((turn - arrives) / every) + 1) : null;
}

export function resistance(board: Board, state: GameState) {
  const plants = state.patch.filter(id => isPlant(board.speciesById.get(id)!));
  const thriving = plants.filter(id => countOf(board, state, id) >= THRIVING_AT);
  const wet = thriving.filter(id => likesWetGround(board.speciesById.get(id)!)).length;
  const strength = Number(thriving.length >= 10) + Number(plants.length >= MIX_KINDS) + Number(wet >= 2 && (state.water ?? 0) >= MARSH);
  return { thriving: thriving.length, kinds: plants.length, wet, strength };
}

export function weedDue(board: Board, state: GameState, turn = state.turn) {
  const weeds = board.invaders.filter(i => !i.pest);
  const elapsed = turn + 1 - state.long!.retreat!.started;
  return elapsed % WEED_INTERVAL === 0 ? weeds[(elapsed / WEED_INTERVAL - 1) % weeds.length] : undefined;
}

/**
 * What invaders take at the end of this turn. An invasive plant smothers one plant for each step it has
 * spread. A pest is on all the trees it can live on, and takes more of each the further it has spread.
 */
export function attackedNext(board: Board, state: GameState): { id: string; by: Invader; takes: number }[] {
  return board.invaders.flatMap(by => {
    const cover = state.cover[by.species.id] ?? 0;
    const here = cover > 0 ? state.patch.filter(id => by.targets.includes(id)) : [];
    return by.pest ? here.map(id => ({ id, by, takes: PEST_BITE * cover })) : here.slice(0, cover).map(id => ({ id, by, takes: BITE }));
  });
}

/** The animals in the patch that eat a pest. */
export const eatersOf = (patch: string[], { pest }: Invader): string[] => patch.filter(id => pest?.eatenBy.includes(id));

/** Pests that are here or on their way. */
const activePests = (board: Board, state: GameState) =>
  board.invaders.filter(i => i.pest && !isOver(state) && (state.cover[i.species.id] > 0 || (nextArrival(i, state.turn) ?? 0) - state.turn > 0 && (!i.every || nextArrival(i, state.turn)! - state.turn <= LONG_INVADER_EVERY)));
/** The pest that kills this plant, and the one this animal eats, if it is here or on its way */
export const pestOf = (board: Board, state: GameState, id: string) => activePests(board, state).find(i => i.targets.includes(id));
export const pestEatenBy = (board: Board, state: GameState, id: string) => activePests(board, state).find(i => i.pest!.eatenBy.includes(id));

/** The plants of which none are left after this turn's deer and invaders */
export function diesNext(board: Board, state: GameState): string[] {
  const taken = new Map<string, number>();
  for (const { id, takes } of attackedNext(board, state)) taken.set(id, (taken.get(id) ?? 0) + takes);
  for (const id of eatenNext(board, state)) taken.set(id, (taken.get(id) ?? 0) + biteOf(board));
  for (const { id } of strippedNext(board, state)) taken.set(id, (taken.get(id) ?? 0) + RUNAWAY_BITE);
  return [...taken].filter(([id, n]) => n >= countOf(board, state, id)).map(([id]) => id);
}

/** How many plants keep an invasive one out. Where deer are eating, some of the young ones don't make it. */
export const nativesNeeded = (herd: number, board?: Board) => (appetiteOf(herd, board) > 0 ? 2 : 1);
