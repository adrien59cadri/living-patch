import type { Board, GameState } from '../../src/lib/board';
import { hasGround, likesWetGround } from '../../src/lib/ground';

export type Slot = { progress: number; until: number; tree?: string };

export function mow(slots: Slot[], mowings: number, turn: number, closeAfter: number) {
  let amount = 12 / mowings;
  for (const slot of slots.filter(s => !s.tree && s.progress < 4)) {
    const part = Math.min(amount, 4 - slot.progress);
    slot.progress += part;
    if (slot.progress === 4) slot.until = turn + closeAfter;
    amount -= part;
    if (!amount) break;
  }
}

export function closeSlots(slots: Slot[], patch: string[], turn: number, closeAfter: number) {
  for (const slot of slots) {
    if (slot.tree && !patch.includes(slot.tree)) { delete slot.tree; slot.until = turn + closeAfter; }
    if (!slot.tree && slot.progress === 4 && slot.until <= turn) slot.progress = 0;
  }
}

export const waterLifeCount = (board: Board, state: GameState) =>
  state.patch.filter(id => !hasGround(board, { water: 0 }, id) || likesWetGround(board.speciesById.get(id)!)).length;
