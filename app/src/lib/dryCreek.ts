import type { Board, GameState } from './board';
import { countOf, damBuilders } from './ground';
import { OPEN, THICKET } from './land';
import { removeFrom } from './needs';
import { BEAVERS_DAM, MOST_COVER, THRIVING_AT } from './numbers';
import { smothers } from './smother';
import { fitAt, MARSH, MEADOW, POND } from './water';

export const DRY_BANK_TREES = ['plant_black-willow', 'plant_silver-maple', 'plant_river-birch'];
export const DRY_OPEN_TURNS = 4;

export const dryTrees = (board: Board, state: GameState) =>
  DRY_BANK_TREES.filter(id => state.patch.includes(id) && countOf(board, state, id) >= THRIVING_AT).length;

export const dryWaterLife = (board: Board, state: GameState) =>
  state.patch.filter(id => !DRY_BANK_TREES.includes(id)
    && fitAt(board.speciesById.get(id)!, MEADOW) === 'none').length;

const woodyOf = (slots: NonNullable<GameState['dryCreek']>['slots']) => slots.every(Boolean) ? OPEN : THICKET;

export function mowDryCreek(state: GameState): GameState {
  const slots = state.dryCreek!.slots.map(slot => slot && { ...slot });
  slots[slots.findIndex(slot => !slot)] = { until: state.turn + DRY_OPEN_TURNS };
  return { ...state, woody: woodyOf(slots), dryCreek: { ...state.dryCreek!, slots } };
}

export function plantDryBank(state: GameState, id: string): GameState {
  if (!state.dryCreek || !DRY_BANK_TREES.includes(id)) return state;
  const slots = state.dryCreek.slots.map(slot => slot && { ...slot });
  const free = slots.find(slot => slot && !slot.tree);
  if (!free) throw new Error('A bank tree needs an open third.');
  free.tree = id;
  return { ...state, dryCreek: { ...state.dryCreek, slots } };
}

export function closeDryCreek(state: GameState): GameState {
  const slots = state.dryCreek!.slots.map(slot => {
    if (!slot) return null;
    if (slot.tree && !state.patch.includes(slot.tree)) return { until: state.turn + DRY_OPEN_TURNS };
    return !slot.tree && slot.until <= state.turn ? null : slot;
  });
  return { ...state, woody: woodyOf(slots), dryCreek: { ...state.dryCreek!, slots } };
}

export function dryWeedsSpread(board: Board, before: GameState, after: GameState): boolean {
  return board.invaders.filter(i => !i.pest).some(({ species: { id } }) =>
    (after.cover[id] ?? 0) > (before.cover[id] ?? 0)
    || ((before.cover[id] ?? 0) > 0 && before.cover[id] < MOST_COVER && !smothers(board, before)));
}

export function dryQuiet(board: Board, before: GameState, after: GameState): number {
  const spread = dryWeedsSpread(board, before, after);
  const eligible = damBuilders(board, after) >= BEAVERS_DAM && (after.water ?? 0) >= MARSH && dryWaterLife(board, after) >= 4;
  return eligible && after.lost.length === before.lost.length && !spread ? before.dryCreek!.quiet + 1 : 0;
}

export function dryWater(board: Board, state: GameState): number {
  return Math.max(0, Math.min(POND, state.water! + (damBuilders(board, state) >= BEAVERS_DAM ? 1 : -1)));
}

export const floodedBankTree = (state: GameState, water: number) =>
  state.water !== undefined && state.water < POND && water === POND ? DRY_BANK_TREES.find(id => state.patch.includes(id)) : undefined;

export function floodDryBank(board: Board, state: GameState, water: number): GameState {
  const tree = floodedBankTree(state, water);
  if (!tree) return state;
  const boxes = [...new Set([...(state.long?.boxes ?? []), ...(board.takesBox ?? [])])];
  const withHoles = { ...state, long: { ...state.long!, boxes } };
  return removeFrom(board, withHoles, [{ id: tree, reason: 'died standing when the water reached the pond' }]);
}
