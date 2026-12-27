/**
 * Interaction vocabulary — the single source of truth for how species affect each other.
 *
 * Packs store a plain verb ("eats_seeds"). The academic category ("herbivory") and who
 * depends on whom are derived from the verb, so they can never disagree with the data.
 *
 * Convention: `source` is always the species that acts or benefits.
 */

import { ANIMAL_PARTS, EARLY_STAGES, PLANT_PARTS } from './vocabulary.js';
import type { EarlyStage, Part } from './vocabulary.js';

export type InteractionCategory =
  | 'mutualism'
  | 'commensalism'
  | 'herbivory'
  | 'predation'
  | 'parasitism'
  | 'competition'
  | 'amensalism';

/** A link in words. As a sentence: "<source> <label> <target> <whileYoung>", or "<target> <inverse> <source> <many>" */
export interface LinkWords {
  label: string;
  inverse: string;
  /** "while still a tadpole", when only the young do it */
  whileYoung?: string;
  /** "tadpoles" */
  many?: string;
}

/** Who loses something if the other party disappears. */
export type Dependency = 'source' | 'both' | 'none';

export interface VerbDefinition {
  category: InteractionCategory;
  /** Reads as "<source> <label> <target>" */
  label: string;
  /** Reads as "<target> <inverse> <source>" */
  inverse: string;
  dependency: Dependency;
}

export const INTERACTION_VERBS = {
  // Animals eating animals
  eats: { category: 'predation', label: 'eats', inverse: 'is eaten by', dependency: 'source' },

  // Feeding on plants
  eats_plant: { category: 'herbivory', label: 'feeds on', inverse: 'is food for', dependency: 'source' },
  eats_seeds: { category: 'herbivory', label: 'eats seeds or nuts of', inverse: 'provides seeds or nuts to', dependency: 'source' },
  eats_fruit: { category: 'herbivory', label: 'eats fruit of', inverse: 'provides fruit to', dependency: 'source' },
  sips_nectar: { category: 'herbivory', label: 'drinks nectar of', inverse: 'provides nectar to', dependency: 'source' },
  drinks_sap: { category: 'herbivory', label: 'drinks sap of', inverse: 'provides sap to', dependency: 'source' },
  raises_young_on: { category: 'herbivory', label: 'raises young on', inverse: 'is a host plant for', dependency: 'source' },

  // Both sides gain
  pollinates: { category: 'mutualism', label: 'pollinates', inverse: 'is pollinated by', dependency: 'both' },
  spreads_seeds_of: { category: 'mutualism', label: 'spreads seeds of', inverse: 'has its seeds spread by', dependency: 'both' },
  trades_nutrients_with: { category: 'mutualism', label: 'trades nutrients with', inverse: 'trades nutrients with', dependency: 'both' },

  // One gains, the other is unaffected
  nests_in: { category: 'commensalism', label: 'nests in', inverse: 'is a nest site for', dependency: 'source' },
  uses_home_made_by: { category: 'commensalism', label: 'uses cavities or burrows made by', inverse: 'makes cavities or burrows for', dependency: 'source' },
  uses_habitat_made_by: { category: 'commensalism', label: 'uses habitat created by', inverse: 'creates habitat for', dependency: 'source' },
  shelters_in: { category: 'commensalism', label: 'shelters or perches in', inverse: 'gives shelter to', dependency: 'source' },
  forages_on: { category: 'commensalism', label: 'finds food on', inverse: 'is a feeding site for', dependency: 'source' },
  decomposes: { category: 'commensalism', label: 'decomposes dead wood of', inverse: 'has its dead wood recycled by', dependency: 'source' },
  associates_with: { category: 'commensalism', label: 'is often found with', inverse: 'is often found with', dependency: 'none' },

  // One gains at the other's expense
  parasitizes: { category: 'parasitism', label: 'is a parasite of', inverse: 'is parasitized by', dependency: 'source' },
  competes_with: { category: 'competition', label: 'competes with', inverse: 'competes with', dependency: 'none' },
  suppresses: { category: 'amensalism', label: 'suppresses', inverse: 'is suppressed by', dependency: 'none' },
} as const satisfies Record<string, VerbDefinition>;

export type InteractionVerb = keyof typeof INTERACTION_VERBS;

export const INTERACTION_VERB_KEYS = Object.keys(INTERACTION_VERBS) as [InteractionVerb, ...InteractionVerb[]];

export function categoryOf(verb: InteractionVerb): InteractionCategory {
  return INTERACTION_VERBS[verb].category;
}

const PARTS: Record<Part, { label: string }> = { ...ANIMAL_PARTS, ...PLANT_PARTS };

/** What a link says, down to what is eaten and by whom: a crow "eats eggs and goslings of" a goose, not "eats" it */
export function wordsOf({ verb, takes, by }: { verb: InteractionVerb; takes?: Part[]; by?: EarlyStage }): LinkWords {
  const { label, inverse } = INTERACTION_VERBS[verb];
  const parts = takes?.map(p => PARTS[p].label);
  const listed = parts && (parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0]);
  return {
    label: listed ? `eats ${listed} of` : label,
    inverse: listed ? `loses ${listed} to` : inverse,
    ...(by && { whileYoung: `while still a ${EARLY_STAGES[by].label}`, many: EARLY_STAGES[by].many }),
  };
}
