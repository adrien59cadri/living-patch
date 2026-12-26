import type { Species, EcologicalStatusMode } from '../types';
import { FORMS, HABITATS, SEASONS, replacements } from '../../../pack-tools/lib/vocabulary';
import { getCommonName } from './labels';
import { occurrencesOf, regionsOf } from './occurrences';
import {
  getTopLevelForms,
  getChildForms,
  getTopLevelHabitats,
  getChildHabitats,
  getTopLevelKeystoneTypes,
  getChildKeystoneTypes,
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

const current = { form: replacements(FORMS), season: replacements(SEASONS), habitat: replacements(HABITATS) };
/** Groups keep their own name, even where it was once a word too ("scrub") */
const groups = new Set([...getTopLevelForms(), ...getTopLevelHabitats()]);

/** Filter values from a link, with words that have since been replaced brought up to date. */
export const upToDate = (kind: keyof typeof current, values: string[]): string[] =>
  [...new Set(values.map(v => (groups.has(v) ? v : current[kind].get(v) ?? v)))];

export function filterSpecies(species: Species[], filters: FilterState): Species[] {
  const { search, forms, seasons, habitats, keystone_types, areas, conservation_statuses, ecological_statuses } = filters;
  const q = search.toLowerCase().trim().replace(/-/g, ' ');

  const formKeys = new Set(expandKeys(forms, getTopLevelForms(), getChildForms));
  const habitatKeys = new Set(expandKeys(habitats, getTopLevelHabitats(), getChildHabitats));

  const keystoneKeys = new Set(expandKeys(keystone_types, getTopLevelKeystoneTypes(), getChildKeystoneTypes));

  return species.filter(s => {
    if (formKeys.size > 0 && !formKeys.has(s.form)) return false;
    if (conservation_statuses.length > 0) {
      if (!s.conservation_status || !conservation_statuses.includes(s.conservation_status)) return false;
    }

    // Regional filters must all hold in the same region: "invasive" + "France" means
    // invasive in France, not invasive somewhere and also present in France.
    return occurrencesOf(s).some(o => {
      if (areas.length > 0 && !areas.includes(o.region)) return false;
      if (seasons.length > 0 && !o.season?.some(v => seasons.includes(v))) return false;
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
  const occurrences = species.flatMap(occurrencesOf);
  const statuses = new Set(occurrences.map(o => o.status));
  const iucn = new Set<string | undefined>(species.map(s => s.conservation_status));
  return {
    forms: uniqueSorted(species.map(s => s.form)),
    seasons: uniqueSorted(occurrences.flatMap(o => o.season ?? [])),
    habitats: uniqueSorted(occurrences.flatMap(o => o.habitat ?? [])),
    keystone_types: uniqueSorted(occurrences.map(o => (o.is_keystone ? o.keystone_type : undefined))),
    areas: uniqueSorted(species.flatMap(regionsOf)),
    conservation_statuses: CONSERVATION_ORDERED.filter(code => iucn.has(code)) as string[],
    ecological_statuses: ['n', ...(['i', 'nb', 'nnna'] as const).filter(code => statuses.has(code))],
  };
}

export type FilterOptions = ReturnType<typeof getFilterOptions>;
