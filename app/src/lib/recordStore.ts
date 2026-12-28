import { LEVELS } from './level';
import type { Level } from './level';

/*
 * The high scores and firsts of long games, like on an arcade machine. They outlive the patches: starting a patch
 * or the whole map over leaves them, and only Settings clears them. Each keeps the rules it was made under, as
 * scores from different versions of the game don't quite compare.
 * This file must not import game.ts, as Settings uses it and the game only loads when it is played.
 */
const KEY = 'living-patch-records-v1';
/** How many are kept for each place, and of whole maps */
export const MOST_KEPT = 5;

export interface PatchRecord {
  /** One game, so that playing on raises its score instead of adding another */
  game: string;
  place: string;
  isWild: boolean;
  isSlow: boolean;
  level: Level;
  points: number;
  species: number;
  turn: number;
  chapter: number;
  rules: number;
  /** Like 2026-12-28, on the player's clock */
  day: string;
}
export interface MapRecord { map: string; points: number; species: number; places: number; rules: number; day: string }

const FIRSTS = {
  rooted: { icon: '🌱', name: 'Taken root', how: 'Finish the first chapter of a long game' },
  stands: { icon: '🌳', name: 'Stands on its own', how: 'Finish all four chapters in one patch' },
  species_50: { icon: '🦋', name: '50 species', how: 'Have 50 species in one patch' },
  species_100: { icon: '🌍', name: '100 species', how: 'Have 100 species in one patch' },
  hard: { icon: LEVELS.hard.icon, name: 'Hard ground', how: 'Finish the first chapter at the Hard level' },
  beaver: { icon: '🦫', name: 'Beavers are back', how: 'Have beavers in a patch' },
  share: { icon: '🤝', name: 'Shared nursery', how: 'Raise plants for other patches' },
  ladder: { icon: '🪜', name: 'A way up', how: 'Build a fish ladder' },
  open: { icon: '🌊', name: 'Barrier out', how: 'Take away what blocks a stream' },
  corridor: { icon: '🐾', name: 'Safe crossing', how: 'Make a wildlife corridor' },
  valley: { icon: '🌿', name: 'A lighter touch', how: 'Step back at the Beaver pond and hold for ten turns with one group' },
  all_rivers: { icon: '🏅', name: 'Every river runs free', how: 'Open every blocked stream of a map' },
  all_places: { icon: '🗺️', name: 'Life in every place', how: 'Get past the first chapter in every place of a map, with all patches there at once' },
} as const;
export type FirstId = keyof typeof FIRSTS;
export const ALL_FIRSTS = (Object.keys(FIRSTS) as FirstId[]).map(id => ({ id, ...FIRSTS[id] }));

export interface Records { patches: PatchRecord[]; maps: MapRecord[]; firsts: Partial<Record<FirstId, string>>; /** Which map this is, counted up each time it is started over */ map: number; regionMaps?: Record<string, number> }
const NONE: Records = { patches: [], maps: [], firsts: {}, map: 1 };

export function readRecords(): Records {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Records> | null;
    return {
      patches: Array.isArray(saved?.patches) ? saved.patches : [], maps: Array.isArray(saved?.maps) ? saved.maps : [],
      firsts: saved?.firsts && typeof saved.firsts === 'object' ? saved.firsts : {}, regionMaps: saved?.regionMaps, map: Number(saved?.map) || NONE.map,
    };
  } catch {
    return NONE;
  }
}
export function save(records: Records) {
  try {
    localStorage.setItem(KEY, JSON.stringify(records));
  } catch {
    // Private browsing: the game still works, it is just not kept
  }
}

/** The map was started over, so what comes next is another map */
export function nextMap(region?: string) {
  const records = readRecords();
  const map = Math.max(records.map, ...Object.values(records.regionMaps ?? {})) + 1;
  if (region) save({ ...records, regionMaps: { ...records.regionMaps, [region]: map } });
  else save({ ...records, map, regionMaps: undefined });
}
/** Only from Settings. The map counter goes on, or the map being played would look like a new one */
export function clearRecords() {
  const { map, regionMaps } = readRecords();
  save({ ...NONE, map, regionMaps });
}
export const hasRecords = () => { const { patches, maps, firsts } = readRecords(); return patches.length + maps.length + Object.keys(firsts).length > 0; };
