import type { Occurrence, Species } from '../types';

/** Every regional record of a species. Falls back to its own fields for groups and fixtures. */
export function occurrencesOf(species: Species): Omit<Occurrence, 'taxon_id'>[] {
  return species.occurrences ?? [species];
}

export function regionsOf(species: Species): string[] {
  return [...new Set(occurrencesOf(species).map(o => o.region).filter(Boolean))];
}

/** The species as it lives in one region. Unknown regions leave it unchanged. */
export function viewInRegion(species: Species, region: string | null): Species {
  const match = species.occurrences?.find(o => o.region === region);
  if (!match || !species.occurrences) return species;
  // Clear the default region's optional fields so none leak into this one.
  const cleared: Partial<Species> = {
    status: undefined, habitat: undefined, behavior: undefined, season: undefined, active_months: undefined,
    life_stages: undefined, is_keystone: undefined, keystone_type: undefined, keystone_description: undefined,
    familiarity: undefined, deer_damage: undefined, wetland_rating: undefined,
    soil: undefined, shade: undefined, root_depth: undefined,
  };
  const local: Partial<Occurrence> = { ...match };
  delete local.taxon_id;
  return { ...species, ...cleared, ...local };
}
