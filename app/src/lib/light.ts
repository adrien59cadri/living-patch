import type { Species } from '../types';
import { PLANT_FORMS } from './designTokens';
import type { Fit } from './water';

/*
 * How much light reaches the floor of a wood. Only a game in shady woods has these steps (`board.startLight`).
 * The player opens gaps by taking a tree out, and the crowns close over them again. Why, and where that comes
 * from, is in docs/game-design.md.
 */
export const DEEP_SHADE = 0;
export const DAPPLED = 1;
export const GAPS = 2;
export const LIGHT = [
  { name: 'Deep shade', icon: '🌲' },
  { name: 'Dappled shade', icon: '🌳' },
  { name: 'Sunny gaps', icon: '🌤️' },
] as const;

/** The crowns close a step after this many turns, counted from the last time light was let in */
export const CROWNS_CLOSE_AFTER = 8;
/** A tree killed standing lets light in this many turns later */
export const GIRDLED_FALLS_AFTER = 3;
/** How many trees of its kind go for each opening */
export const TREES_CUT = 3;

/** What each step of light offers, in the words of the plant data */
const OFFERS = [['shade'], ['dappled', 'part_shade', 'shade'], ['sun', 'part_shade']] as const;
const ORDER = ['shade', 'dappled', 'part_shade', 'sun'];
const isTree = (species: Species) => species.form === 'tree';

/** Trees are the shade, and animals follow their food. The other plants go by the light they grow in */
export function lightFit(species: Species, light: number): Fit {
  if (isTree(species) || !PLANT_FORMS.has(species.form) || !species.light) return 'full';
  const grows: readonly string[] = species.light;
  if (OFFERS[light].some(l => grows.includes(l))) return 'full';
  return light === DEEP_SHADE && grows.every(l => l === 'sun') ? 'none' : 'less';
}

/** Whether it wants more light than there is now, and not less */
export const wantsMoreLight = (species: Species, light: number): boolean =>
  lightFit(species, light) !== 'full' && Math.min(...species.light!.map(l => ORDER.indexOf(l))) > ORDER.indexOf(OFFERS[light][0]);

/** The plants of the floor: everything under the trees */
export const isFloorPlant = (species: Species) => PLANT_FORMS.has(species.form) && !isTree(species);
/** Shrubs, ferns and flowers that a wood in deep shade can hold from the first day */
export const isShadePlant = (species: Species) => isFloorPlant(species) && !!species.light && lightFit(species, DEEP_SHADE) === 'full';
