/** Food, room, hunters and births. */
import type { Board, GameState } from './board';
import { countOf, isLasting, isPlant, likesDryGround, mostOf } from './ground';
import { risksOf } from './needs';
import { AT_RISK_ROOM, EATERS_PER_MEAL, FOOD_EACH, ROOM, RUNAWAY_AT, SPARED } from './numbers';
import { grownOf } from './slow';

/** True when something here eats fawns, which slows the herd */
export const hasFawnHunter = (board: Board, patch: string[]) => isLasting(board) && patch.some(id => board.speciesById.get(id)!.hunts_fawns);

/** What hunts an animal here */
export const huntersOf = (board: Board, patch: string[], id: string): string[] => (board.hunters.get(id) ?? []).filter(h => patch.includes(h));

/**
 * A plant eater known for outbreaks, that something in the deck hunts but nothing here does. It keeps
 * growing until its plants are bare, and then starves. Those that nothing is known to hunt are left out,
 * as there would be no answer.
 */
export const isUnhunted = (board: Board, patch: string[], id: string): boolean =>
  !!board.speciesById.get(id)?.outbreaks && board.hunters.has(id) && !!board.eats.get(id)?.some(p => !board.needs.has(p) && patch.includes(p)) && huntersOf(board, patch, id).length === 0;

/** How many the patch can feed or hold: space for a plant, and food for an animal */
export function roomFor(board: Board, state: Pick<GameState, 'patch' | 'count' | 'long' | 'water' | 'woody' | 'light' | 'growing'>, id: string): number {
  const most = mostOf(board, state, id);
  const needs = board.needs.get(id);
  if (!needs) return most;
  return Math.max(1, Math.min(most, risksOf(board, state, id).length > 0 ? AT_RISK_ROOM : ROOM, Math.floor(foodFor(board, state, id) / FOOD_EACH)));
}

/** How many there are of all that an animal can eat here */
export function foodFor(board: Board, state: Pick<GameState, 'patch' | 'count' | 'growing'>, id: string): number {
  if (board.settlement?.plankton[id]) return ROOM * FOOD_EACH;
  const here = grownOf(state);
  const foods = new Set(board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers).filter(p => p !== id && here.includes(p)));
  return [...foods].reduce((sum, p) => sum + countOf(board, state, p), 0);
}

/**
 * Births this turn, or deaths when negative. Births rise with the number there already, and fall as the
 * room fills up. With more than there is room for, half of those too many are lost.
 */
export function birthsOf(board: Board, state: Pick<GameState, 'patch' | 'count' | 'long' | 'water' | 'woody' | 'light' | 'growing'>, id: string): number {
  if (board.settlement?.species === id) return 0;
  if (state.growing?.[id]) return 0;
  const have = countOf(board, state, id);
  if (isUnhunted(board, state.patch, id)) {
    const isBare = !board.eats.get(id)!.some(p => !board.needs.has(p) && state.patch.includes(p) && countOf(board, state, p) > SPARED);
    return isBare ? -Math.floor(have / 2) : Math.min(mostOf(board, state, id) - have, Math.ceil(have / 2));
  }
  const room = roomFor(board, state, id);
  if (have === room) return 0;
  if (have > room) return -Math.ceil((have - room) / 2);
  return Math.min(room - have, Math.max(1, Math.round((have * (room - have)) / room)));
}

/** Plant eaters that nothing here hunts, and that are too many for the plants */
function runaways(board: Board, state: Pick<GameState, 'patch' | 'count'>): string[] {
  return state.patch.filter(id => countOf(board, state, id) >= RUNAWAY_AT && isUnhunted(board, state.patch, id));
}

/** The plants that runaway animals strip at the end of this turn: each the one it eats that there is most of. */
export function strippedNext(board: Board, state: Pick<GameState, 'patch' | 'count'>): { id: string; by: string }[] {
  return runaways(board, state).map(by => {
    const plants = board.eats.get(by)!.filter(p => !board.needs.has(p) && state.patch.includes(p));
    return { id: plants.reduce((most, p) => (countOf(board, state, p) > countOf(board, state, most) ? p : most)), by };
  });
}

/**
 * Animals take from whatever they eat that there is most of. So hunters keep their prey down, and a
 * varied patch spreads the load. They always leave a few, as rare prey is hard to find.
 */
export function feed(board: Board, state: GameState): GameState {
  const count = { ...state.count };
  for (const id of state.patch) {
    let prey: string | null = null;
    for (const p of board.eats.get(id) ?? []) if (count[p] !== undefined && (prey === null || count[p] > count[prey])) prey = p;
    if (prey === null) continue;
    count[prey] -= Math.max(0, Math.min(Math.ceil(state.count[id] / EATERS_PER_MEAL), count[prey] - SPARED));
  }
  return { ...state, count };
}

/** Every species breeds at once, each from how things stood before */
export function breed(board: Board, state: GameState): GameState {
  const isStunted = (id: string) => state.store ? !!state.store.empty && isPlant(board.speciesById.get(id)!)
    && !likesDryGround(board.speciesById.get(id)!) && !board.pondLife?.includes(id) : false;
  return { ...state, count: Object.fromEntries(state.patch.map(id => [id, countOf(board, state, id) + (isStunted(id) ? Math.min(0, birthsOf(board, state, id)) : birthsOf(board, state, id))])) };
}
