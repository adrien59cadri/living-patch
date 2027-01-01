/** Audit fixtures only. The daily dealer and saved days do not import these. */
import type { Board, GameState } from '../../src/lib/board';
import { chainSteps } from '../../src/lib/score';

const isPlant = (b: Board, id: string) => !b.needs.has(id);
const animals = (b: Board, s: GameState) => s.patch.filter(id => !isPlant(b, id)).length;
const hunters = (b: Board, s: GameState) => [...chainSteps(b, s.patch).values()].filter(step => step >= 2).length;
/** Insect pests can't be pulled out */
export const weeds = (b: Board, s: GameState) => b.invaders.filter(i => !i.pest && s.cover[i.species.id] > 0).map(i => i.species.id);
const without = (s: GameState, gone: string[]): GameState => ({ ...s, patch: s.patch.filter(id => !gone.includes(id)) });

export const STARTS: Record<string, (b: Board, s: GameState) => GameState> = {
  // Four deer are here, and have eaten one of the plants
  'Too many deer': (b, s) => ({ ...without(s, s.patch.filter(id => isPlant(b, id)).slice(-1)), herd: 4, mostDeer: 4 }),
  // Every plant that is a weed in the deal is here already and has spread twice
  'Overrun by weeds': (b, s) => ({ ...s, cover: Object.fromEntries(b.invaders.filter(i => !i.pest).map(i => [i.species.id, 2])) }),
  // One plant is left
  'Nearly bare ground': (_, s) => without(s, s.patch.slice(1)),
};
export const GOALS: Record<string, (b: Board, s: GameState, lostLately: number) => boolean> = {
  'At most 2 deer and 10 plants': (b, s) => s.herd <= 2 && s.patch.length - animals(b, s) >= 10,
  'No weed left and 8 animals': (b, s) => weeds(b, s).length === 0 && animals(b, s) >= 8,
  '4 hunters stay': (b, s) => hunters(b, s) >= 4,
  '20 species, none lost for 4 turns': (_, s, lostLately) => s.patch.length >= 20 && lostLately === 0,
};
