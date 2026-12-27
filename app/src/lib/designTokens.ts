/**
 * Colors, icons and labels. The words of the data (forms, habitats, diets, ...) and their labels come from
 * pack-tools/lib/vocabulary.ts.
 */
import { DIETS, FORMS, FORM_GROUPS, HABITATS, HABITAT_GROUPS, SEASONS } from '../../../pack-tools/lib/vocabulary';
import type { FormGroup } from '../../../pack-tools/lib/vocabulary';

// ============================================================================
// FORM COLORS - Map species form to hex color
// ============================================================================

export const FORM_COLORS: Record<string, string> = {
  bird: '#FFB366',           // pastel orange
  plant: '#C8E6A0',          // pastel chartreuse (yellow-green)
  insect: '#FF9999',         // pastel red/coral
  mammal: '#87CEEB',         // pastel blue (sky blue)
  amphibian: '#A0E7E5',      // pastel turquoise (cyan)
  reptile: '#D8B8FF',        // pastel purple/lavender
  fungus: '#D4A574',         // pastel brown (mushroom color)
  default: '#D3D3D3',        // pastel gray
};

// ============================================================================
// RELATIONSHIP COLORS - Map symbiosis type to hex color
// ============================================================================

export const RELATIONSHIP_COLORS: Record<string, string> = {
  mutualism: '#C8E6A0',      // pastel chartreuse (cooperation/plants)
  herbivory: '#F2D479',    // pastel gold
  predation: '#FF9999',      // pastel red
  parasitism: '#FFB366',     // pastel orange
  competition: '#D3D3D3',    // pastel gray
  commensalism: '#87CEEB',   // pastel blue
  amensalism: '#E8C4E8',     // pastel purple
};

// Saturated relationship colors for critical strength (full intensity)
export const RELATIONSHIP_COLORS_CRITICAL: Record<string, string> = {
  mutualism: '#3a9e1a',      // deep green
  herbivory: '#8a6d00',    // deep gold
  predation: '#cc1111',      // deep red
  parasitism: '#cc6600',     // deep orange
  competition: '#555555',    // dark gray
  commensalism: '#0077bb',   // deep blue
  amensalism: '#8b2eb8',     // deep purple
};

// Medium-saturation relationship colors for important strength
export const RELATIONSHIP_COLORS_IMPORTANT: Record<string, string> = {
  mutualism: '#6dc040',      // medium green
  herbivory: '#c29b0c',    // medium gold
  predation: '#e03333',      // medium red
  parasitism: '#e08800',     // medium amber
  competition: '#999999',    // medium gray
  commensalism: '#2299dd',   // medium blue
  amensalism: '#b055cc',     // medium purple
};

// ============================================================================
// FORM ICONS - Emoji representation for each form type
// ============================================================================

export const FORM_ICONS: Record<string, string> = {
  bird: '🐦',
  woodpecker: '🪵',
  raptor: '🦅',
  owl: '🦉',
  songbird: '🐦',
  warbler: '🐦',
  hummingbird: '🐦',
  wading_bird: '🦢',
  mammal: '🦫',
  bat: '🦇',
  plant: '🌱',
  tree: '🌳',
  wildflower: '🌸',
  shrub: '🌿',
  insect: '🐜',
  butterfly: '🦋',
  beetle: '🪲',
  bug: '🐛',
  bee: '🐝',
  dragonfly: '🦟',
  frog: '🐸',
  fungus: '🍄',
  duck: '🦆',
  galliforme: '🦃',
  shorebird: '🐦',
  vulture: '🦅',
  corvid: '🐦‍⬛',
  dove: '🕊️',
  kingfisher: '🐦',
  moth: '🦋',
  ant: '🐜',
  grasshopper: '🦗',
  spider: '🕷️',
  crustacean: '🦀',
  mollusk: '🦪',
  fish: '🐟',
  salamander: '🦎',
  toad: '🐸',
  turtle: '🐢',
  snake: '🐍',
  lizard: '🦎',
  rabbit: '🐇',
  rodent: '🐿️',
  canid: '🦊',
  felid: '🐈',
  mustelid: '🦦',
  shrew: '🐁',
  grass: '🌾',
  algae: '🟢',
  vine: '🍃',
  amphibian: '🐸',
  reptile: '🐍',
  invertebrate: '🦀',
  nightjar: '🐦',
};

// ============================================================================
// SYMBIOSIS ICONS - Emoji representation for relationship types
// ============================================================================

export const SYMBIOSIS_ICONS: Record<string, string> = {
  mutualism: '🤝',
  parasitism: '🪱',
  predation: '🦅',
  herbivory: '🌿',
  competition: '⚡',
  commensalism: '↗️',
  amensalism: '🚫',
};

// ============================================================================
// KEYSTONE ICONS - Emoji representation for keystone types
// ============================================================================

export const KEYSTONE_ICONS: Record<string, string> = {
  // Top-level categories
  predator: '🦅',
  ecosystem_engineer: '⚙️',
  foundation_species: '🌳',
  mutualist: '🤝',
  trophic_anchor: '🌰',
  // Subtypes: predator
  apex_predator: '🦅',
  insectivore: '🪶',
  // Subtypes: ecosystem_engineer
  cavity_creator: '🪵',
  habitat_modifier: '🦫',
  // Subtypes: mutualist
  pollinator: '🐝',
  seed_disperser: '🐿️',
  // Subtypes: trophic_anchor
  host_plant: '🌿',
  mast_producer: '🍂',
  forage_species: '🐭',
};

// ============================================================================
// KEYSTONE LABELS - Full label + icon for keystone badges
// ============================================================================

export const KEYSTONE_LABELS: Record<string, string> = {
  // Top-level categories
  predator: '🦅 Predator',
  ecosystem_engineer: '⚙️ Ecosystem Engineer',
  foundation_species: '🌳 Foundation Species',
  mutualist: '🤝 Mutualist',
  trophic_anchor: '🌰 Trophic Anchor',
  // Subtypes: predator
  apex_predator: '🦅 Apex Predator',
  insectivore: '🪶 Insectivore',
  // Subtypes: ecosystem_engineer
  cavity_creator: '🪵 Cavity Creator',
  habitat_modifier: '🦫 Habitat Modifier',
  // Subtypes: mutualist
  pollinator: '🐝 Pollinator',
  seed_disperser: '🐿️ Seed Disperser',
  // Subtypes: trophic_anchor
  host_plant: '🌿 Host Plant',
  mast_producer: '🍂 Mast Producer',
  forage_species: '🐭 Forage Species',
};

// ============================================================================
// CONSERVATION STATUS - IUCN Red List tier tokens
// ============================================================================

export const CONSERVATION_STATUS_COLORS: Record<string, string> = {
  EX: '#1a1a1a',
  EW: '#542344',
  CR: '#CC0000',
  EN: '#CC6600',
  VU: '#997700',
  NT: '#006666',
  LC: '#006600',
  DD: '#888888',
};

export const CONSERVATION_STATUS_ICONS: Record<string, string> = {
  EX: '💀',
  EW: '🏚️',
  CR: '🔴',
  EN: '🟠',
  VU: '🟡',
  NT: '🔵',
  LC: '🟢',
  DD: '⬜',
};

export const CONSERVATION_STATUS_LABELS: Record<string, string> = {
  EX: '💀 Extinct',
  EW: '🏚️ Extinct in the Wild',
  CR: '🔴 Critically Endangered',
  EN: '🟠 Endangered',
  VU: '🟡 Vulnerable',
  NT: '🔵 Near Threatened',
  LC: '🟢 Least Concern',
  DD: '⬜ Data Deficient',
};

// ============================================================================
// ECOLOGICAL STATUS - Regional standing of a species (native bully / non-native / invasive)
// ============================================================================

export const ECOLOGICAL_STATUS_LABELS: Record<string, string> = {
  n:    'Native',
  nb:   '⚠️ Native Bully',
  nnna: '🌍 Non-Native',
  i:    '🚫 Invasive',
};

export const ECOLOGICAL_STATUS_COLORS: Record<string, string> = {
  n:    '#16a34a', // green-600  — native, no concern
  nb:   '#b45309', // amber-700  — native concern
  nnna: '#0369a1', // sky-700    — introduced, low threat
  i:    '#7c3aed', // violet-700 — active ecological threat (distinct from conservation red)
};

export const ECOLOGICAL_STATUS_DESCRIPTIONS: Record<string, string> = {
  n:    'Native species that occurred naturally in this region before European contact. No management action needed.',
  nb:   'Native species that spreads aggressively and outcompetes other natives, reducing local diversity.',
  nnna: 'Non-native species introduced by humans but not spreading aggressively. Remains largely localized.',
  i:    'Non-native species spreading aggressively and causing significant ecological damage. Requires management.',
};

export function getEcologicalStatusLabel(status: string): string {
  return ECOLOGICAL_STATUS_LABELS[status] ?? status;
}

// ============================================================================
// FORM CATEGORIZATION - Group specific forms into base categories
// ============================================================================

const groupOf = new Map<string, FormGroup>([
  ...Object.entries(FORMS).map(([form, { group }]) => [form, group] as const),
  ...(Object.keys(FORM_GROUPS) as FormGroup[]).map(group => [group, group] as const),
]);
const formsIn = (...groups: FormGroup[]): Set<string> => new Set([...groupOf].filter(([, g]) => groups.includes(g)).map(([form]) => form));

export const BIRD_FORMS = formsIn('bird');
export const PLANT_FORMS = formsIn('plant');
export const INSECT_FORMS = formsIn('insect');
export const FUNGI_FORMS = formsIn('fungus');
export const WILDLIFE_FORMS = formsIn('mammal', 'invertebrate', 'amphibian', 'reptile', 'fish');

// ============================================================================
// LABEL MAPS - Human-readable labels for all categorical data
// ============================================================================

const labelsOf = (...lists: Record<string, { label: string }>[]): Record<string, string> =>
  Object.fromEntries(lists.flatMap(list => Object.entries(list).map(([word, { label }]) => [word, label])));

export const FORM_LABELS = labelsOf(FORM_GROUPS, FORMS);
export const SEASON_LABELS = labelsOf(SEASONS);
export const HABITAT_LABELS = labelsOf(HABITAT_GROUPS, HABITATS);
export const DIET_LABELS = labelsOf(DIETS);

export const HABITAT_ICONS: Record<string, string> = {
  wooded: '🌲',
  aquatic: '💧',
  coastal: '🌊',
  open: '🌾',
  scrub: '🪨',
  urban: '🌻',
};

export const SYMBIOSIS_LABELS: Record<string, string> = {
  mutualism: 'Mutualism',
  herbivory: 'Herbivory',
  parasitism: 'Parasitism',
  predation: 'Predation',
  competition: 'Competition',
  commensalism: 'Commensalism',
  amensalism: 'Suppression',
  related: 'Related Species',
};

export const KEYSTONE_TYPE_LABELS: Record<string, string> = {
  // Top-level categories
  predator: 'Predator',
  ecosystem_engineer: 'Ecosystem Engineer',
  foundation_species: 'Foundation Species',
  mutualist: 'Mutualist',
  trophic_anchor: 'Trophic Anchor',
  // Subtypes: predator
  apex_predator: 'Apex Predator',
  insectivore: 'Insectivore',
  // Subtypes: ecosystem_engineer
  cavity_creator: 'Cavity Creator',
  habitat_modifier: 'Habitat Modifier',
  // Subtypes: mutualist
  pollinator: 'Pollinator',
  seed_disperser: 'Seed Disperser',
  // Subtypes: trophic_anchor
  host_plant: 'Host Plant',
  mast_producer: 'Mast Producer',
  forage_species: 'Forage Species',
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/** The wide kind of a form: "woodpecker" → "bird" */
export function getFormBase(form: string): string {
  return groupOf.get(form) ?? form;
}

/**
 * Get color for a species form (hex).
 */
export function getFormColor(form: string): string {
  const baseForm = getFormBase(form);
  return FORM_COLORS[baseForm] || FORM_COLORS.default;
}

/**
 * Get color for a relationship/symbiosis type (hex).
 */
export function getRelationshipColor(category?: string): string {
  return RELATIONSHIP_COLORS[category || ''] || RELATIONSHIP_COLORS.competition;
}

/**
 * Get icon for a form.
 */
export function getFormIcon(form: string): string {
  return FORM_ICONS[form] ?? FORM_ICONS.plant;
}

/**
 * Get icon for a symbiosis type.
 */
export function getSymbiosisIcon(type: string): string {
  return SYMBIOSIS_ICONS[type] ?? '🔗';
}

/**
 * Get icon for a keystone type.
 */
export function getKeystoneIcon(type: string): string {
  return KEYSTONE_ICONS[type] ?? '⭐';
}

/**
 * Get keystone label (icon + text) for a keystone type.
 */
export function getKeystoneLabel(type: string): string {
  return KEYSTONE_LABELS[type] ?? '⭐ Keystone';
}

/**
 * Get conservation status label (icon + text) for an IUCN status code.
 */
export function getConservationStatusLabel(status: string): string {
  return CONSERVATION_STATUS_LABELS[status] ?? status;
}
