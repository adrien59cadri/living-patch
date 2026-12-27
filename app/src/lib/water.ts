import type { Species } from '../types';
import { PLANT_FORMS } from './designTokens';
import { belongsIn, settingById } from './settings';

/** Still water and wet ground, by the words of the data */
export const WET_HABITATS = ['wetland', 'marsh', 'swamp', 'bog', 'wet_meadow', 'vernal_pool', 'pond'];

/*
 * The four steps between a beaver pond and a meadow. Only a game that starts behind a dam has them
 * (`board.startWater`). What follows a pond, and where that comes from, is in docs/game-design.md.
 */
export const MEADOW = 0;
export const WET_MEADOW = 1;
export const MARSH = 2;
export const POND = 3;
export const WATER = [
  { name: 'Meadow', icon: '🌾' },
  { name: 'Wet meadow', icon: '🌱' },
  { name: 'Marsh', icon: '🪷' },
  { name: 'Pond', icon: '💧' },
] as const;

/** A dam that breaks lets out most of a pond, and later the rest */
export const afterBreak = (water: number) => (water === POND ? WET_MEADOW : MEADOW);

/** Whether a species finds its kind of ground: as much as it could want, only a little, or none */
export type Fit = 'full' | 'less' | 'none';

/** For each kind of life, its fit from meadow to pond */
const FITS = {
  water: ['none', 'none', 'less', 'full'],
  stream: ['less', 'less', 'less', 'full'],
  wet: ['none', 'full', 'full', 'full'],
  marsh: ['less', 'full', 'full', 'full'],
  damp: ['full', 'full', 'full', 'less'],
  between: ['full', 'full', 'less', 'less'],
  dry: ['full', 'less', 'less', 'less'],
  any: ['full', 'full', 'full', 'full'],
} as const satisfies Record<string, readonly Fit[]>;

const OPEN_WATER = new Set(['pond', 'lake']);
const STILL_WET = new Set([...OPEN_WATER, 'marsh', 'wetland', 'swamp', 'bog', 'vernal_pool']);
const RUNNING = new Set(['stream', 'river']);
/** Where a plant can stand with its feet wet but its leaves in the air */
const SHALLOWS = new Set(['streamside', 'wetland', 'swamp', 'wet_meadow', 'vernal_pool']);

/** Plants go by their wetland rating, animals by where they are known to live. A creek still runs when the pond is gone */
function kindOf({ form, habitat, wetland_rating: rating }: Species): keyof typeof FITS {
  const places: readonly string[] = habitat ?? [];
  if (form === 'algae') return 'water';
  if (PLANT_FORMS.has(form)) {
    if (rating === 'OBL') return places.some(h => OPEN_WATER.has(h)) && !places.some(h => SHALLOWS.has(h)) ? 'water' : 'marsh';
    if (rating === 'FACW') return 'damp';
    return rating === 'FACU' || rating === 'UPL' ? 'dry' : 'between';
  }
  if (form === 'fish') return places.some(h => RUNNING.has(h)) ? 'stream' : 'water';
  return places.length > 0 && places.every(h => STILL_WET.has(h)) ? 'wet' : 'any';
}

/** Plants of damp ground grow well on the edge of a pond. Games begun before rules 14 did not count that (`hasEdge`) */
export const fitAt = (species: Species, water: number, hasEdge = false): Fit => {
  const kind = kindOf(species);
  return hasEdge && kind === 'damp' ? 'full' : FITS[kind][water];
};

/** True where the species comes without extra effort */
export function atHomeAt(species: Species, water: number, hasEdge = false): boolean {
  if (PLANT_FORMS.has(species.form)) return fitAt(species, water, hasEdge) === 'full';
  if (fitAt(species, water) === 'none') return false;
  return (water > MEADOW && belongsIn(species.habitat, settingById('creek'))) || (water < MARSH && belongsIn(species.habitat, settingById('meadow')));
}
