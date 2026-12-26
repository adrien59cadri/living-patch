/** The kinds of land a game can be set in. Each groups the `habitat` values used in the data. */
export type SettingId = 'woods' | 'meadow' | 'creek';

export interface Setting { id: SettingId; name: string; icon: string; habitats: Set<string> }

export const SETTINGS: Setting[] = [
  {
    id: 'woods', name: 'Woods', icon: '🌳',
    habitats: new Set([
      'forest', 'woodland', 'forest_edge', 'deciduous_forest', 'mixed_forest', 'coniferous_forest', 'woodland_edge',
      'forest_understory', 'forest_floor', 'forest_stream', 'open_woodland', 'rocky_slope', 'north_facing_slope', 'ravine',
    ]),
  },
  {
    id: 'meadow', name: 'Meadow', icon: '🌾',
    habitats: new Set([
      'meadow', 'field', 'field_edge', 'open_field', 'dry_meadow', 'wet_meadow', 'meadow_wet', 'grassland', 'prairie',
      'shrubland', 'hedgerow', 'garden', 'lawn', 'park', 'suburban', 'farmland', 'agricultural', 'cultivated',
      'cultivated_field', 'roadside', 'disturbed', 'disturbed_site',
    ]),
  },
  {
    id: 'creek', name: 'Creek', icon: '💧',
    habitats: new Set([
      'riparian', 'wetland', 'wetland_edge', 'pond', 'beaver_pond', 'spring_fed_pond', 'vernal_pool', 'streamside',
      'stream', 'stream_edge', 'forest_stream', 'cold_water_creek', 'marsh', 'freshwater_marsh', 'salt_marsh', 'wet_meadow',
      'meadow_wet', 'bog', 'seepage', 'floodplain', 'estuary', 'water',
    ]),
  },
];

const KNOWN = new Set(SETTINGS.flatMap(s => [...s.habitats]));

/** False only when the species is known to live in other kinds of land. */
export function belongsIn(habitat: readonly string[] | null | undefined, setting: Setting): boolean {
  const known = (habitat ?? []).filter(h => KNOWN.has(h));
  return known.length === 0 || known.some(h => setting.habitats.has(h));
}

/** True when every place the species is known to live is this kind of land. */
export function onlyIn(habitat: readonly string[] | null | undefined, setting: Setting): boolean {
  const known = (habitat ?? []).filter(h => KNOWN.has(h));
  return known.length > 0 && known.every(h => setting.habitats.has(h));
}

export const settingById = (id: SettingId): Setting => SETTINGS.find(s => s.id === id)!;
