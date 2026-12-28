import type { Deck } from '../types';

type Grazing = { grazing?: Deck['grazing'] };
type Growth = Grazing & { isCalm?: boolean; deerBreedAt?: number };
type Herd = { herd: number; herdBirths: number };

/** Deer at the start, how often there is one more, and the most the land can hold */
export const STARTING_HERD = 2;
export const MOST_DEER = 6;
/** A herd this big eats from one plant a turn, then two */
export const HERD_EATS = [3, 5] as const;
/** Deer breed in proportion to their number: there is one more each time the births add up to this */
export const HERD_BREEDS_AT = 4;
/** A daily patch is meant to be casual: its deer breed slower, so there is time to notice them */
export const DAILY_HERD_BREEDS_AT = 12;
export const breedsAt = ({ isCalm, deerBreedAt = 1, grazing }: Growth) =>
  (isCalm ? grazing?.daily_births ?? DAILY_HERD_BREEDS_AT : grazing?.births ?? HERD_BREEDS_AT) * deerBreedAt;
export const capacityOf = (board: Grazing) => board.grazing?.capacity ?? MOST_DEER;
export const biteOf = (board: Grazing) => board.grazing?.bite ?? BITE;

/** How many the deer, or an invasive plant, take from a plant in one turn */
export const BITE = 5;
export const CULL_SIZE = 2;
export const HUNT_KEEPS = 2;
export const isWalled = (state: { turn: number; wallUntil: number }) => state.turn < state.wallUntil;

/** How many plants a herd of this size eats each turn. */
export const appetiteOf = (herd: number, board?: Grazing) => (board?.grazing?.thresholds ?? HERD_EATS).filter(size => herd >= size).length;

/** The plants deer eat at the end of this turn: those they like best first, then the most recently planted. */
export function eatenNext(board: Grazing & { browsed: Map<string, boolean> }, state: {
  patch: string[]; fenced: string[]; herd: number; turn: number; wallUntil: number; long?: { hasDeerFence?: boolean };
}): string[] {
  if (isWalled(state) || state.long?.hasDeerFence) return [];
  return state.patch
    .filter(id => board.browsed.has(id) && !state.fenced.includes(id))
    .reverse()
    .sort((a, b) => Number(board.browsed.get(b)) - Number(board.browsed.get(a)))
    .slice(0, appetiteOf(state.herd, board));
}


/** Resolve births and immigration against the surviving patch before the yearly hunt. */
export function growHerd(board: Growth & { grazer?: string }, state: Herd & { isHunted: boolean },
  next: Herd, huntedFawns: () => boolean) {
  // Deer breed in proportion to their number. With none left, some still wander in
  if (board.grazer && next.herd < capacityOf(board)) {
    // When the herd is absent, immigration fills the same accumulator as births.
    const growth = state.herd || (board.grazing?.immigration ?? 1);
    const births = state.herdBirths + growth * (huntedFawns() ? 0.5 : 1);
    next.herd += Math.floor(births / breedsAt(board));
    next.herd = Math.min(capacityOf(board), next.herd);
    next.herdBirths = births % breedsAt(board);
  }

  if (state.isHunted) next.herd = Math.max(Math.min(next.herd, HUNT_KEEPS), next.herd - CULL_SIZE);
}
