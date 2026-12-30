/*
 * How far the land has grown up: the steps of a field that closes in, and those of a wood that opens. What a
 * step is called in the packs is in LAND_TYPES. Why, and where that comes from, is in docs/game-design.md.
 *
 * The two still sort species in their own way, a field by habitat and a wood by light.
 */
import type { LandType } from '../../../pack-tools/lib/vocabulary';
import type { Species } from '../types';
import type { Ground } from './board';
import { PLANT_FORMS } from './designTokens';
import { belongsIn, settingById } from './settings';
import type { Fit } from './water';

interface Step { type: LandType; name: string; icon: string }

// An old field (`board.startWoody`). Shrubs and trees close in by themselves; mowing and voles hold them back

export const OPEN = 0;
export const THICKET = 2;
export const YOUNG_WOODS = 3;
export const GROWTH = [
  { type: 'meadow', name: 'Open meadow', icon: '🌾' },
  { type: 'meadow_with_shrubs', name: 'Meadow with shrubs', icon: '🌿' },
  { type: 'thicket', name: 'Thicket', icon: '🪾' },
  { type: 'young_woods', name: 'Young woods', icon: '🌲' },
] as const satisfies readonly Step[];

/** The ladder that goes on to a wood (`state.goesOn`) */
export const SHADY_WOODS = 4;
export const GROWN = [...GROWTH, { type: 'shady_woods', name: 'Shady woods', icon: '🌳' }] as const satisfies readonly Step[];

/** The field gains a step of shrubs and trees after every so many turns, and half as fast with this many voles in it */
export const CLOSES_EVERY = 4;
/** A daily patch is meant to be casual, so its field closes in slower */
export const DAILY_CLOSES_EVERY = 6;
/** From the thicket on, a ladder that goes on to a wood takes longer for each step */
export const WOOD_CLOSES_EVERY = 8;
export const VOLES_HOLD = 6;
export const MEADOW_CROWD = 6;

/** For each kind of life, its fit from open meadow to shady woods */
const FITS = {
  open: ['full', 'full', 'less', 'none', 'none'],
  edge: ['full', 'full', 'full', 'less', 'none'],
  shade: ['full', 'full', 'less', 'less', 'full'],
  cover: ['less', 'full', 'full', 'full', 'less'],
  any: ['full', 'full', 'full', 'full', 'full'],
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
export const atHomeInField = (species: Species, woody: number, goesOn?: boolean): boolean =>
  (goesOn ? grownFit : growthFit)(species, woody) === 'full' && (belongsIn(species.habitat, meadow) || (woody >= THICKET && belongsIn(species.habitat, woods)));

// Shady woods (`board.startLight`). The player opens gaps by taking a tree out, and the crowns close over them again

export const DEEP_SHADE = 0;
export const DAPPLED = 1;
export const GAPS = 2;
export const LIGHT = [
  { type: 'shady_woods', name: 'Deep shade', icon: '🌲' },
  { type: 'dappled_woods', name: 'Dappled shade', icon: '🌳' },
  { type: 'woods_with_gaps', name: 'Sunny gaps', icon: '🌤️' },
] as const satisfies readonly Step[];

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

/** The light on the ground at each step of the ladder that goes on to a wood */
const LIGHT_IN_FIELD = [['sun'], ['sun', 'part_shade'], ['part_shade'], ['dappled', 'part_shade', 'shade'], ['shade']] as const;

/**
 * On the ladder that goes on to a wood, plants go by the light they grow in and the rest by where they live.
 * Trees and shrubs, and plants whose light is not known, go by where they live too
 */
export function grownFit(species: Species, woody: number): Fit {
  if (WOODY.has(species.form) || !PLANT_FORMS.has(species.form) || !species.light?.length) return growthFit(species, woody);
  const grows: readonly string[] = species.light;
  if (LIGHT_IN_FIELD[woody].some(l => grows.includes(l))) return 'full';
  // Sun alone under closed trees, or shade alone in the open, is no place to live
  const isOpposite = (woody === SHADY_WOODS && grows.every(l => l === 'sun')) || (woody === OPEN && grows.every(l => l === 'shade'));
  return isOpposite ? 'none' : 'less';
}

export interface Ladder {
  /** Where a game keeps its step */
  key: 'woody' | 'light';
  title: string;
  steps: readonly Step[];
  fit: (species: Species, step: number) => Fit;
  /** Said of what a step has no place for */
  left: string;
}
const FIELD: Ladder = { key: 'woody', title: 'Shrubs and trees', steps: GROWTH, fit: growthFit, left: 'could not stay when trees took over the meadow' };
const WOOD: Ladder = { key: 'light', title: 'Light at ground level', steps: LIGHT, fit: lightFit, left: 'could not live in the shade when the gap closed' };

/** The steps of this land and where it is on them, or null where it does not grow up */
export function ladderOf(state: Pick<Ground, 'woody' | 'light' | 'goesOn'>): Ladder & { now: number } | null {
  if (state.woody !== undefined) return { ...FIELD, ...(state.goesOn && { steps: GROWN, fit: grownFit }), now: state.woody };
  return state.light !== undefined ? { ...WOOD, now: state.light } : null;
}
