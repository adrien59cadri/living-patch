import type { Species } from '../types';
import { PLANT_FORMS } from './designTokens';
import { belongsIn, settingById } from './settings';
import type { Fit } from './water';

/*
 * The four steps from a meadow to a wood. Only a game on an old field has them (`board.startWoody`).
 * Shrubs and trees close in by themselves; mowing and voles hold them back. Why, and where that comes
 * from, is in docs/game-design.md.
 */
export const OPEN = 0;
export const THICKET = 2;
export const YOUNG_WOODS = 3;
export const GROWTH = [
  { name: 'Open meadow', icon: '🌾' },
  { name: 'Meadow with shrubs', icon: '🌿' },
  { name: 'Thicket', icon: '🪾' },
  { name: 'Young woods', icon: '🌲' },
] as const;

/** The field gains a step of shrubs and trees after every so many turns, and half as fast with this many voles in it */
export const CLOSES_EVERY = 4;
/** A daily patch is meant to be casual, so its field closes in slower */
export const DAILY_CLOSES_EVERY = 6;
export const VOLES_HOLD = 6;

/** For each kind of life, its fit from open meadow to young woods */
const FITS = {
  open: ['full', 'full', 'less', 'none'],
  edge: ['full', 'full', 'full', 'less'],
  shade: ['full', 'full', 'less', 'less'],
  cover: ['less', 'full', 'full', 'full'],
  any: ['full', 'full', 'full', 'full'],
} as const satisfies Record<string, readonly Fit[]>;

const WOODY = new Set(['tree', 'shrub', 'vine']);
const GRASSLAND = new Set(['meadow', 'field', 'grassland', 'farmland', 'wet_meadow']);
/** Also open, though a species of gardens alone is not one of meadows */
const OPEN_TOO = new Set([...GRASSLAND, 'garden', 'town', 'roadside']);
const COVER = new Set(['shrubland', 'forest_edge']);
const woods = settingById('woods');
const meadow = settingById('meadow');

/** By where it is known to live. Trees and shrubs want to grow tall, so mowing keeps them small */
function kindOf({ form, habitat }: Species): keyof typeof FITS {
  const places: readonly string[] = habitat ?? [];
  if (WOODY.has(form)) return 'cover';
  if (places.length === 0) return 'any';
  // The edge of a wood still gets sun. Under closed trees it does not
  const inWoods = places.some(h => woods.habitats.has(h) && h !== 'forest_edge');
  const inGrass = places.some(h => GRASSLAND.has(h));
  if (PLANT_FORMS.has(form)) return inWoods ? 'shade' : 'open';
  if (inGrass) return places.every(h => OPEN_TOO.has(h)) ? 'open' : inWoods ? 'any' : 'edge';
  return places.some(h => COVER.has(h)) ? 'cover' : 'any';
}

export const growthFit = (species: Species, woody: number): Fit => FITS[kindOf(species)][woody];
export const isOpenLife = (species: Species) => kindOf(species) === 'open';
export const isWoody = (species: Species) => WOODY.has(species.form);

/** True where the species comes without extra effort */
export const atHomeInField = (species: Species, woody: number): boolean =>
  growthFit(species, woody) === 'full' && (belongsIn(species.habitat, meadow) || (woody >= THICKET && belongsIn(species.habitat, woods)));
