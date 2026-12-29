import type { Deck } from '../types';
import type { Opener } from '../../../pack-tools/lib/vocabulary';
import { countOf } from './ground';
import { LIVING_BANK, THRIVING_AT } from './numbers';
import { canHelp } from './nursery';
import { bankOf } from './trouble';
import type { Board, GameState } from './board';

/*
 * Which places of a map can be played. It begins with one of a few, and what grows there opens the others.
 * It only decides what the map offers. The rules never ask for it, so a saved game plays back the same.
 * Why these, and how they were measured, is in docs/game-design.md.
 */

/** This many kinds of forest bird have to do well */
const FOREST_BIRDS = 3;

interface Patch { board: Board; state: GameState }

const forestBirds = ({ board, state }: Patch) => state.patch.filter(id =>
  id.startsWith('bird_') && board.speciesById.get(id)!.habitat?.some(h => h.includes('forest')) && countOf(board, state, id) >= THRIVING_AT).length;

const WAITS: Record<Opener, { text: string; needed: number; now: (patch: Patch) => number }> = {
  chapter_2: { text: 'Finish chapter 2', needed: 2, now: patch => (patch.state.long?.chapter ?? 1) - 1 },
  living_bank: { text: `Grow ${LIVING_BANK} kinds of trees or shrubs that hold the bank`, needed: LIVING_BANK, now: ({ board, state }) => bankOf(board, state.patch).length },
  forest_birds: { text: `Have ${FOREST_BIRDS} kinds of forest birds do well, at least ${THRIVING_AT} of each`, needed: FOREST_BIRDS, now: forestBirds },
  shared_nursery: { text: 'Share a plant nursery with the places next to it', needed: 1, now: ({ state }) => (state.long?.isShared ? 1 : 0) },
};
export const waitText = (what: Opener) => WAITS[what].text;
/** How far a patch is with it. Without a patch, not begun */
export const progressOf = (what: Opener, patch?: Patch): { now: number; needed: number } => {
  const { needed, now } = WAITS[what];
  return { now: patch ? Math.min(now(patch), needed) : 0, needed };
};
const isMet = (what: Opener, patch: Patch) => progressOf(what, patch).now >= WAITS[what].needed;

/** What this patch opens as it is now. Past its first chapter, it opens the other places to begin with */
export const opensNow = (place: string, patch: Patch, map: Deck[]): string[] =>
  map.some(d => d.id === place && d.state === 'development') ? [] : map
  .filter(d => d.id !== place && (d.waits_for ? d.waits_for.some(w => w.place === place && isMet(w.what, patch)) : canHelp(patch.state)))
  .map(d => d.id);

/** The places that can be played. `kept` were opened before, `begun` have a game or had one. A map not begun offers every place to begin with */
export const openPlaces = (map: Deck[], kept: string[], begun: string[]): string[] => map
  .filter(d => kept.includes(d.id) || begun.includes(d.id) || (!d.waits_for && !map.some(o => o.state !== 'development' && begun.includes(o.id))))
  .map(d => d.id);
