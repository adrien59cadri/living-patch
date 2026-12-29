/** What each animal needs, and what leaves when that goes. */
import type { Board, GameState, Invader, Need, SoftNeed } from './board';
import { hasGround, nameOf } from './ground';
import { NEARBY, VARIED_DIET } from './numbers';
import { grownOf } from './slow';

export function unmetNeeds(board: Board, patch: string[], id: string, boxes: string[] = []): Need[] {
  return (board.needs.get(id) ?? []).filter(need => !need.providers.some(p => patch.includes(p)) && !(need.isHome && boxes.includes(id)));
}

/** "Can't live without milkweed" says it all; listing other foods as well would mislead */
export function missingFor(board: Board, state: GameState, id: string): Need[] {
  const unmet = unmetNeeds(board, grownOf(state), id, state.long?.boxes);
  const critical = unmet.filter(need => need.kind === 'critical');
  return critical.length > 0 ? critical : unmet;
}

/**
 * The usual food or home that this animal lacks here, so that it is at risk. Not where animals come by
 * themselves, as it is no choice of the player there
 */
export function risksOf(board: Board, { patch, long }: Pick<GameState, 'patch' | 'long'>, id: string): SoftNeed[] {
  if (board.animalsCome) return [];
  const isVaried = () => new Set(board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers).filter(p => p !== id && patch.includes(p))).size >= VARIED_DIET;
  return (board.soft?.get(id) ?? []).filter(n => !n.providers.some(p => patch.includes(p)) && !(n.kind === 'home' ? long?.boxes?.includes(id) : isVaried()));
}

/** What would settle an animal at risk, those on offer first: another kind of food, or a home */
export function settlersOf(board: Board, state: GameState, id: string, { kind, providers }: SoftNeed): string[] {
  const any = kind === 'home' ? providers : board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers);
  return [...new Set(any)].filter(p => p !== id && !state.patch.includes(p)).sort((a, b) => Number(state.row.includes(b)) - Number(state.row.includes(a)));
}

/** Animals at risk here that adding this species would settle */
export const settledBy = (board: Board, state: GameState, id: string): string[] =>
  state.patch.filter(a => risksOf(board, state, a).length > 0 && risksOf(board, { ...state, patch: [...state.patch, id] }, a).length === 0);

/** The invader that is here and would kill this species. */
export function blockerOf(board: Board, state: GameState, id: string): Invader | undefined {
  return board.invaders.find(i => state.cover[i.species.id] > 0 && i.targets.includes(id));
}

/** The patch has what this species needs, whatever it costs. */
export function canLive(board: Board, state: GameState, id: string): boolean {
  return !blockerOf(board, state, id) && hasGround(board, state, id) && unmetNeeds(board, grownOf(state), id, state.long?.boxes).length === 0;
}

/** The animals waiting nearby: the first in the pile. Only where animals come by themselves */
export const nearbyOf = (board: Board, state: Pick<GameState, 'deck'>): string[] =>
  board.animalsCome ? state.deck.filter(id => board.needs.has(id)).slice(0, NEARBY) : [];

/** Animals in the row that could come in next if this species were added now. */
export function unlockedBy(board: Board, state: GameState, id: string): string[] {
  return [...state.row, ...nearbyOf(board, state)].filter(other => other !== id
    && unmetNeeds(board, state.patch, other, state.long?.boxes).length > 0
    && unmetNeeds(board, [...state.patch, id], other, state.long?.boxes).length === 0);
}

/** Who here would have to leave, sooner or later, without these species. */
export function dependOn(board: Board, { patch, long }: Pick<GameState, 'patch' | 'long'>, ids: string[]): string[] {
  let left = patch.filter(p => !ids.includes(p));
  for (;;) {
    const staying = left.filter(p => unmetNeeds(board, left, p, long?.boxes).length === 0);
    if (staying.length === left.length) return patch.filter(p => !ids.includes(p) && !left.includes(p));
    left = staying;
  }
}

/** Remove species, then every animal left without something it needs, and so on. */
export function removeFrom(board: Board, state: GameState, hit: { id: string; reason: string }[]): GameState {
  const lost = [...state.lost];
  let patch = state.patch;
  const drop = (id: string, why: string, after?: string[]) => {
    lost.push({ id, reason: why, after });
    patch = patch.filter(p => p !== id);
  };
  hit.forEach(({ id, reason }) => drop(id, reason));
  for (;;) {
    const present = patch;
    const leaving = present.filter(id => unmetNeeds(board, present, id, state.long?.boxes).length > 0);
    if (leaving.length === 0) break;
    for (const id of leaving) {
      const [need] = unmetNeeds(board, present, id, state.long?.boxes);
      // Say who it depended on, or a long chain of losses looks like it came from nowhere
      const after = need.providers.filter(p => state.patch.includes(p));
      const gone = after.map(p => nameOf(board, p));
      const names = gone.length > 1 ? `${gone.slice(0, -1).join(', ')} and ${gone[gone.length - 1]}` : gone[0];
      drop(id, need.kind === 'food' ? `left: ${names} ${gone.length > 1 ? 'were' : 'was'} its last food here` : `left: it ${need.phrase} ${names}`, after);
    }
  }
  const count = Object.fromEntries(Object.entries(state.count).filter(([id]) => patch.includes(id)));
  // In a long game they may come back one day. What comes by itself never turns into a card
  const deck = state.long ? [...state.deck, ...state.patch.filter(id => !patch.includes(id) && id !== board.settlement?.species && !board.comers?.includes(id))] : state.deck;
  if (state.settlement && board.settlement && !patch.includes(board.settlement.species)) {
    state = { ...state, settlement: { ...state.settlement, grown: 0, wild: 0, brought: 0, independent: 0, evidence: 0 } };
  }
  return { ...state, patch, lost, count, deck, fenced: state.fenced.filter(id => patch.includes(id)) };
}
