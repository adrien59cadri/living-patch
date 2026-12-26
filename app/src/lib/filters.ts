import type { Species, EcologicalStatusMode } from '../types';
import { getCommonName } from './labels';
import { occurrencesOf, regionsOf } from './occurrences';
import {
  getTopLevelForms,
  getAllDescendantForms,
  getTopLevelHabitats,
  getAllDescendantHabitats,
  getTopLevelKeystoneTypes,
  getAllDescendantKeystoneTypes,
  CONSERVATION_ORDERED,
} from './taxonomies';

export interface FilterState {
  search: string;
  forms: string[];
  seasons: string[];
  habitats: string[];
  keystone_types: string[];
  areas: string[];
  conservation_statuses: string[];
  ecological_statuses: string[];
}

export const EMPTY_FILTERS: FilterState = {
  search: '',
  forms: [],
  seasons: [],
  habitats: [],
  keystone_types: [],
  areas: [],
  conservation_statuses: [],
  ecological_statuses: [],
};

export function filterSpecies(species: Species[], filters: FilterState): Species[] {
  const { search, forms, seasons, habitats, keystone_types, areas, conservation_statuses, ecological_statuses } = filters;
  const q = search.toLowerCase().trim().replace(/-/g, ' ');

  const formKeys = new Set(expandKeys(forms, getTopLevelForms(), getAllDescendantForms));
  const habitatKeys = new Set(expandKeys(habitats, getTopLevelHabitats(), getAllDescendantHabitats));

  const keystoneKeys = new Set(expandKeys(keystone_types, getTopLevelKeystoneTypes(), getAllDescendantKeystoneTypes));

  return species.filter(s => {
    if (formKeys.size > 0 && !formKeys.has(s.form)) return false;
    if (conservation_statuses.length > 0) {
      if (!s.conservation_status || !conservation_statuses.includes(s.conservation_status)) return false;
    }

    // Regional filters must all hold in the same region: "invasive" + "France" means
    // invasive in France, not invasive somewhere and also present in France.
    return occurrencesOf(s).some(o => {
      if (areas.length > 0 && !areas.includes(o.region)) return false;
      if (seasons.length > 0 && !seasons.some(f => o.season?.includes(f))) return false;
      if (habitatKeys.size > 0 && !o.habitat?.some(h => habitatKeys.has(h))) return false;
      if (keystoneKeys.size > 0 && !(o.is_keystone && o.keystone_type && keystoneKeys.has(o.keystone_type))) return false;
      if (ecological_statuses.length > 0 && !ecological_statuses.includes(o.status ?? 'n')) return false;
      if (!q) return true;
      return [
        getCommonName(s.common_name),
        s.latin_name ?? '',
        o.functional_description,
        s.form,
        ...(o.habitat ?? []),
        ...(s.diet ?? []),
        ...(o.behavior ?? []),
        ...(o.season ?? []),
      ]
        .join(' ')
        .toLowerCase()
        .replace(/-/g, ' ')
        .includes(q);
    });
  });
}

export function ecologicalStatusModeToStatuses(mode: EcologicalStatusMode): string[] {
  if (mode === 'native_only') return ['n', 'nb'];
  if (mode === 'non_native_invasive') return ['nnna', 'i'];
  return [];
}

/** Expand any top-level category keys to their leaf descendants. */
function expandKeys(
  keys: string[],
  topLevelSet: string[],
  getDescendants: (k: string) => string[],
): string[] {
  const tl = new Set(topLevelSet);
  return keys.flatMap(k => (tl.has(k) ? [k, ...getDescendants(k)] : [k]));
}

const uniqueSorted = (values: (string | undefined)[]) =>
  [...new Set(values.filter((v): v is string => Boolean(v)))].sort();

export function getFilterOptions(species: Species[]) {
  const places = species.flatMap(occurrencesOf);
  const statuses = new Set(places.map(o => o.status));
  const iucn = new Set<string | undefined>(species.map(s => s.conservation_status));
  return {
    forms: uniqueSorted(species.map(s => s.form)),
    seasons: uniqueSorted(places.flatMap(o => o.season ?? [])),
    habitats: uniqueSorted(places.flatMap(o => o.habitat ?? [])),
    keystone_types: uniqueSorted(places.map(o => (o.is_keystone ? o.keystone_type : undefined))),
    areas: uniqueSorted(species.flatMap(regionsOf)),
    conservation_statuses: CONSERVATION_ORDERED.filter(code => iucn.has(code)) as string[],
    ecological_statuses: ['n', ...(['i', 'nb', 'nnna'] as const).filter(code => statuses.has(code))],
  };
}

export type FilterOptions = ReturnType<typeof getFilterOptions>;
