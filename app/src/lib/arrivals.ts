/** Who can come by itself, from where, and what the others still wait for. */
import type { Board, GameState, Lack } from './board';
import { dryTrees } from './dryCreek';
import { hasGround, isAtHome, mostOf, nameOf, wayOf } from './ground';
import { blockerOf, missingFor, nearbyOf, unmetNeeds } from './needs';
import { COMES_AT, COMES_AT_AWAY, COME_AT_ONCE, NEARBY, NEW_ANIMALS, NEW_PLANTS } from './numbers';
import { foodFor } from './population';

/** What came by itself and was lost can come again on every so many turns */
const COMES_AGAIN_EVERY = 5;
/** At least this many of those nearby could come with what is on offer now */
const WITHIN_REACH = 2;

/** Whether more animals wait in the pile than those nearby */
export const hasMoreNearby = (board: Board, state: Pick<GameState, 'deck'>): boolean =>
  !!board.animalsCome && state.deck.filter(id => board.needs.has(id)).length > NEARBY;

/** Whether any animal left could come: now, or once there is more of its food or an invader is gone */
export const canMoreCome = (board: Board, state: GameState): boolean =>
  state.deck.some(id => board.needs.has(id) && !['need', 'ground'].includes(lackOf(board, state, id)?.kind ?? ''));
export function lackOf(board: Board, state: GameState, id: string): Lack | null {
  if (board.dryCreek && board.speciesById.get(id)?.builds_dams && dryTrees(board, state) < 3) {
    return { kind: 'bank_trees', have: dryTrees(board, state) };
  }
  const blocker = blockerOf(board, state, id);
  if (blocker) return { kind: 'invader', id: blocker.species.id };
  if (!hasGround(board, state, id)) return { kind: 'ground' };
  const [need] = missingFor(board, state, id);
  if (need) return { kind: 'need', need };
  if (!board.needs.get(id)?.some(n => n.kind === 'food')) return null;
  const takes = isAtHome(board, state, id) ? COMES_AT : COMES_AT_AWAY;
  const have = foodFor(board, state, id);
  return have < takes ? { kind: 'food', have, takes } : null;
}

/**
 * Fills up the animals nearby from the pile, by putting them first in it. A few of them can always be
 * reached with the plants on offer and the others nearby, so there is something to work towards.
 */
export function gather(board: Board, state: GameState, staying: string[]): GameState {
  if (!board.animalsCome) return state;
  const near = [...staying];
  const isInReach = (id: string) => unmetNeeds(board, [...state.patch, ...state.row, ...near], id).length === 0;
  while (near.length < NEARBY) {
    const left = state.deck.filter(id => board.needs.has(id) && !near.includes(id));
    if (left.length === 0) break;
    const missing = WITHIN_REACH - near.filter(isInReach).length;
    near.push((missing >= NEARBY - near.length || near.length < missing ? left.find(isInReach) : undefined) ?? left[0]);
  }
  return { ...state, deck: [...near, ...state.deck.filter(id => !near.includes(id))] };
}

/** What could come by itself now, and what still waits for food or water. Those lost come later than those that never came */
export function comersOf(board: Board, state: GameState): { ready: string[]; waiting: string[] } {
  const away = (board.comers ?? []).filter(id => !state.patch.includes(id));
  const waiting = away.filter(id => lackOf(board, state, id) !== null);
  const wasLost = (id: string) => state.lost.some(l => l.id === id);
  return { ready: away.filter(id => !waiting.includes(id)).sort((a, b) => Number(wasLost(a)) - Number(wasLost(b))), waiting };
}

const COMES_BY = { water: 'by water and wind', air: 'through the air', birds: 'on water birds', stream: 'up the stream', land: 'on foot' } as const;
/** The place next door it comes from */
export const neighborOf = (board: Board, id: string) => board.neighbors?.find(n => n.species.includes(id));

/** Its name within a sentence: "the creek", "your Beaver pond" */
export const fromWhere = (board: Board, id: string) => {
  const { name } = neighborOf(board, id)!;
  return name[0].toLowerCase() + name.slice(1);
};

/** The end of a turn with neighbors: one species comes over by itself */
export function arrive(board: Board, state: GameState): GameState {
  const [id] = comersOf(board, state).ready;
  if (!id || (state.lost.some(l => l.id === id) && state.turn % COMES_AGAIN_EVERY !== 0)) return state;
  const count = Math.min(board.needs.has(id) ? NEW_ANIMALS : NEW_PLANTS, mostOf(board, state, id));
  return {
    ...state, patch: [...state.patch, id], count: { ...state.count, [id]: count },
    news: [...state.news, `${nameOf(board, id)} came by itself, ${COMES_BY[wayOf(board.speciesById.get(id)!)!]}, from ${fromWhere(board, id)}.`],
  };
}

/** The end of a turn where animals come by themselves: those that find what they need move in */
export function settle(board: Board, state: GameState): GameState {
  const near = nearbyOf(board, state);
  const coming = near.filter(id => lackOf(board, state, id) === null).slice(0, COME_AT_ONCE);
  const next = {
    ...state,
    patch: [...state.patch, ...coming],
    count: { ...state.count, ...Object.fromEntries(coming.map(id => [id, Math.min(NEW_ANIMALS, mostOf(board, state, id))])) },
    deck: state.deck.filter(id => !coming.includes(id)),
  };
  const staying = near.filter(id => !coming.includes(id));
  if (coming.length > 0) return gather(board, next, staying);
  // Nobody came. One that can't be helped by a card makes way for one that lacks nothing, if there is any
  const ready = next.deck.find(id => board.needs.has(id) && !near.includes(id) && lackOf(board, next, id) === null);
  const others = staying.filter(id => state.long?.wish.kind !== 'bring' || state.long.wish.id !== id);
  const leaving = others.find(id => unmetNeeds(board, [...next.patch, ...next.row], id).length > 0) ?? others[0];
  if (!ready || !leaving) return gather(board, next, staying);
  const pile = [...next.deck.filter(id => id !== leaving), leaving];
  return gather(board, { ...next, deck: pile }, staying.map(id => (id === leaving ? ready : id)));
}
