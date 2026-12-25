import type { Species, LifeStage, Symbiosis } from '../types';
import type { RelatedEntry } from '../lib/relationships';

// ── Builder helpers ──────────────────────────────────────────────────────────

export function makeSpecies(id: string, form: string, overrides: Partial<Species> = {}): Species {
  return {
    id,
    common_name: id,
    form,
    habitat: [],
    diet: [],
    behavior: [],
    season: [],
    functional_description: '',
    life_stages: [],
    region: 'northeast_pa',
    ...overrides,
  };
}

const VERB_FOR: Record<Symbiosis['type'], Symbiosis['verb']> = {
  mutualism: 'pollinates',
  commensalism: 'shelters_in',
  herbivory: 'raises_young_on',
  predation: 'eats',
  parasitism: 'parasitizes',
  competition: 'competes_with',
  amensalism: 'suppresses',
};

export function makeSymbiosis(
  type: Symbiosis['type'],
  source: string,
  targets: string[],
  overrides: Partial<Symbiosis> = {}
): Symbiosis {
  return { type, verb: VERB_FOR[type], source, targets, strength: 'incidental', notes: '', ...overrides };
}

export function buildSymbiosisMap(symbioses: Symbiosis[]): Map<string, Symbiosis[]> {
  const map = new Map<string, Symbiosis[]>();
  for (const sym of symbioses) {
    for (const id of [sym.source, ...sym.targets]) {
      if (!map.has(id)) map.set(id, []);
      map.get(id)!.push(sym);
    }
  }
  return map;
}

// ── Species fixtures ────────────────────────────────────────────────────────

export const mockPlantSpecies: Species = {
  id: 'plant_common-milkweed',
  common_name: 'Common Milkweed',
  latin_name: 'Asclepias syriaca',
  form: 'wildflower',
  habitat: ['field', 'meadow'],
  behavior: ['nectar_source'],
  season: ['summer'],
  functional_description: 'Primary milkweed for Monarch in NE PA.',
  life_stages: ['mature', 'flowering'],
  region: 'northeast_pa',
  active_months: ['Jun-Sep'],
};

export const mockBirdSpecies: Species = {
  id: 'bird_american-robin',
  common_name: 'American Robin',
  latin_name: 'Turdus migratorius',
  form: 'songbird',
  habitat: ['garden', 'woodland'],
  diet: ['frugivore', 'insectivore'],
  behavior: ['ground_forager'],
  season: ['spring', 'summer'],
  functional_description: 'Common lawn thrush.',
  region: 'northeast_pa',
  active_months: ['Mar-Nov'],
};

export const mockGroupSpecies: Species = {
  id: 'group_other-milkweeds',
  common_name: 'Other Native Milkweeds',
  form: 'wildflower',
  habitat: ['field'],
  season: ['summer'],
  functional_description: 'Group placeholder.',
  region: 'northeast_pa',
};

const mockLifeStages: LifeStage[] = [
  { icon: '🥚', name: 'Egg',        description: 'Tiny egg', months: ['Jun-Aug'] },
  { icon: '🐛', name: 'Caterpillar', description: 'Striped larva', months: ['Jun-Sep'] },
  { icon: '🫘', name: 'Chrysalis',  description: 'Jade green', months: ['Jul-Sep'] },
  { icon: '🦋', name: 'Adult',      description: 'Orange and black', months: ['May-Oct'] },
];

export const mockMonarch: Species = {
  id: 'insect_monarch-butterfly',
  common_name: 'Monarch Butterfly',
  latin_name: 'Danaus plexippus',
  form: 'butterfly',
  habitat: ['field', 'meadow', 'garden'],
  diet: ['nectarivore'],
  behavior: ['long_distance_migrant'],
  season: ['spring', 'summer', 'fall_migrant'],
  functional_description:
    'Orange and black butterfly obligate on milkweed. Iconic migrant.',
  life_stages: mockLifeStages,
  region: 'northeast_pa',
  ecological_role: 'herbivore',
  is_keystone: true,
  keystone_type: 'mutualist',
  keystone_description: 'Obligate on milkweed — cannot breed without genus Asclepias.',
  active_months: ['May-Oct'],
};

export const mockMonarchYearRound: Species = {
  ...mockMonarch,
  id: 'mock_year-round',
  common_name: 'Year-Round Species',
  active_months: ['Jan-Dec'],
};

export const mockNoLifeStages: Species = {
  ...mockMonarch,
  id: 'mock_no-stages',
  common_name: 'No Stages Species',
  life_stages: ['mature', 'flowering'], // string-only, should be ignored
};

// ── Symbiosis fixtures ───────────────────────────────────────────────────────

export const mockObligateSymbiosis: Symbiosis = {
  type: 'herbivory',
  verb: 'raises_young_on',
  source: 'insect_monarch-butterfly',
  targets: ['plant_common-milkweed'],
  strength: 'critical',
  notes: 'Monarch caterpillars obligate on Asclepias syriaca.',
};

export const mockMutualismSymbiosis: Symbiosis = {
  type: 'mutualism',
  verb: 'pollinates',
  source: 'insect_monarch-butterfly',
  targets: ['bird_american-robin'],
  strength: 'incidental',
  notes: 'Robin and Monarch share meadow habitat.',
};

// ── RelatedEntry fixtures ────────────────────────────────────────────────────

export const mockObligateEntry: RelatedEntry = {
  species: mockPlantSpecies,
  symbiosis: mockObligateSymbiosis,
  role: 'herbivory',
  strength: 'critical',
  notes: mockObligateSymbiosis.notes,
  isImpacted: true,
};

export const mockBirdEntry: RelatedEntry = {
  species: mockBirdSpecies,
  symbiosis: mockMutualismSymbiosis,
  role: 'mutualism',
  strength: 'incidental',
  notes: mockMutualismSymbiosis.notes,
  isImpacted: false,
};

export const mockGroupEntry: RelatedEntry = {
  species: mockGroupSpecies,
  symbiosis: mockObligateSymbiosis,
  role: 'herbivory',
  strength: 'critical',
  notes: 'Group placeholder entry.',
  isImpacted: true,
};
