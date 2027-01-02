import type { Board, GameState } from './board';

export const pondCosts = { runoff_cut: 6, skim: 2, landing: 4 };
export const inletLife = ['invertebrate_appalachian-brook-crayfish', 'fish_pumpkinseed'];

export function margin(board: Board, state: GameState) {
  return state.patch.filter(id => board.speciesById.get(id)?.holds_banks).length;
}

/** Four water sections. Natural clearing only outpaces a reduced, intercepted load. */
export function pondEnd(board: Board, state: GameState) {
  const pond = state.fishing!;
  const buffered = margin(board, state) >= 2;
  const inflow = Number(!pond.reduced) + Number(!buffered);
  const algae = Math.max(0, Math.min(4, pond.algae + inflow - 1));
  const animals = state.patch.filter(id => board.needs.has(id)).length;
  const held = !inflow && algae <= 1 && pond.access && animals >= 4;
  return { ...pond, algae, streak: held ? pond.streak + 1 : 0 };
}
