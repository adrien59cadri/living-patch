/** Native plants that shade and cover the ground hold weeds back. Why, and which numbers are ours, is in docs/game-design.md */
import type { Board, GameState } from './board';
import { countOf, isPlant } from './ground';
import { COVER_IN_OPEN, COVER_UNDER_TREES, SMOTHERS_FROM, THRIVING_AT } from './numbers';
import { SMOTHER_RULES } from './rules';

/** Trees, shrubs and vines shade. The other plants cover the ground */
const SHADES = new Set(['tree', 'shrub', 'vine']);
/** Where shade is part of the land. Elsewhere the ground layer does it alone */
const WOODED = new Set(['woods', 'shady_woods', 'creek']);

export interface Cover { shade: number; ground: number }

/** How many kinds of thriving plants it takes here, or null where the rule does not play */
export const coverNeeded = (board: Board, state: Pick<GameState, 'long'>): Cover | null =>
  board.isLong && (board.rules ?? 0) >= SMOTHER_RULES && !board.settlement && !state.long?.retreat && (state.long?.chapter ?? 0) >= SMOTHERS_FROM
    ? (WOODED.has(board.setting.id) ? COVER_UNDER_TREES : COVER_IN_OPEN) : null;

export function coverNow(board: Board, state: GameState): Cover {
  const thriving = state.patch.filter(id => isPlant(board.speciesById.get(id)!) && countOf(board, state, id) >= THRIVING_AT);
  const shade = thriving.filter(id => SHADES.has(board.speciesById.get(id)!.form)).length;
  return { shade, ground: thriving.length - shade };
}

/** Whether native plants smother the weeds now */
export function smothers(board: Board, state: GameState): boolean {
  const needed = coverNeeded(board, state);
  if (!needed) return false;
  const now = coverNow(board, state);
  return now.shade >= needed.shade && now.ground >= needed.ground;
}

/** Says so when they begin to, and when they no longer do */
export function coverNews(board: Board, before: GameState, now: GameState): string[] {
  if (smothers(board, now) === smothers(board, before)) return [];
  return [smothers(board, now) ? 'Native plants now cover the ground well enough to smother weeds.' : 'Too few native plants thrive to smother weeds now.'];
}
