import type { Board, GameState } from './board';
import { isPlant } from './ground';
import { CLOSES_EVERY, isOpenLife, THICKET } from './land';

export const closure = CLOSES_EVERY * THICKET;
export const thirds = ['left', 'middle', 'right'];

export function cutThird(state: GameState): GameState {
  const meadow = state.meadow!;
  const ages = meadow.ages.map((age, i) => i === meadow.cuts % 3 ? 0 : age);
  return { ...state, meadow: { ...meadow, ages, cuts: meadow.cuts + 1, last: state.turn } };
}

export function meadowLife(board: Board, state: GameState) {
  const plants = state.patch.filter(id => {
    const species = board.speciesById.get(id)!;
    return isPlant(species) && isOpenLife(species);
  });
  const animals = state.patch.filter(id => board.needs.has(id)).length;
  const flowers = plants.some(id => board.speciesById.get(id)!.form === 'wildflower');
  const ages = state.meadow!.ages;
  const cover = ages.some(age => age >= 3 && age < closure);
  const open = Math.max(...ages) < closure;
  return { plants: plants.length, animals, flowers, cover, open };
}

export function refugeHeld(board: Board, state: GameState) {
  const { plants, animals, flowers, cover, open } = meadowLife(board, state);
  return open && cover && flowers && plants >= 3 && animals >= 4;
}
