import { HABITATS } from '../../../pack-tools/lib/vocabulary';
import type { Habitat, Land } from '../../../pack-tools/lib/vocabulary';

/** The kinds of land a game can be set in. Which habitats belong to each is in pack-tools/lib/vocabulary.ts. */
export type SettingId = Land;

export interface Setting { id: SettingId; name: string; icon: string; habitats: Set<string> }

const landsOf = (habitat: string): readonly Land[] => HABITATS[habitat as Habitat]?.lands ?? [];
const setting = (id: Land, name: string, icon: string, like: Land[] = [id]): Setting =>
  ({ id, name, icon, habitats: new Set(Object.keys(HABITATS).filter(h => landsOf(h).some(land => like.includes(land)))) });

const withStreamside = (woods: Setting): Setting => ({ ...woods, habitats: new Set([...woods.habitats, 'streamside', 'stream']) });

export const SETTINGS: Setting[] = [setting('woods', 'Woods', '🌳'), setting('meadow', 'Meadow', '🌾'), setting('creek', 'Creek', '💧'), setting('marsh', 'Marsh', '🪷'),
  // Water one day and grass another, so life of both is dealt
  setting('beaver_pond', 'Beaver pond', '🦫', ['creek', 'meadow']),
  // Starts as a meadow, and woods grow into it
  setting('old_field', 'Old field', '🌾', ['meadow']),
  // Fields between hedges, with a stream below them
  setting('hedgerows', 'Hedges and stream', '🌿', ['woods', 'meadow', 'creek']),
  setting('intertidal', 'Oyster reef', '🦪', ['marsh']),
  // Woods on a slope down to a creek
  withStreamside(setting('shady_woods', 'Shady woods', '🌲', ['woods']))];

const isKnown = (habitat: string) => landsOf(habitat).length > 0;

/** False only when the species is known to live in other kinds of land. */
export function belongsIn(habitat: readonly string[] | null | undefined, setting: Setting): boolean {
  const known = (habitat ?? []).filter(isKnown);
  return known.length === 0 || known.some(h => setting.habitats.has(h));
}

/** True when every place the species is known to live is this kind of land. */
export function onlyIn(habitat: readonly string[] | null | undefined, setting: Setting): boolean {
  const known = (habitat ?? []).filter(isKnown);
  return known.length > 0 && known.every(h => setting.habitats.has(h));
}

export const settingById = (id: SettingId): Setting => SETTINGS.find(s => s.id === id)!;
