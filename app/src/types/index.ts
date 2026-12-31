/**
 * The data model is defined once, in pack-tools/lib/schema.ts. These are the app's views of it.
 */
import type {
  Campaign as BundledCampaign,
  CommonName,
  EcologicalStatus,
  Interaction,
  LifeStage as PackLifeStage,
  Months,
  Occurrence as PackOccurrence,
  Deck as BundledDeck,
  PlannedPlace,
  Research as BundledResearch,
  Path,
  Line,
  Relation as PackRelation,
  Strength,
  Taxon as PackTaxon,
} from '../../../pack-tools/lib/schema';
import type { InteractionCategory } from '../../../pack-tools/lib/interactions';

export type { CommonName, EcologicalStatus, Months, Path, Line };
export type CampaignStep = Omit<BundledCampaign['steps'][number], 'season' | 'name' | 'before' | 'after'> & {
  season: string; name: string; before: string; after: string;
};
export type Campaign = Omit<BundledCampaign, 'steps'> & { steps: CampaignStep[] };
/** What is true about the place behind a patch */
export interface RealPlace { fictional?: boolean; facts: string[]; links: { title: string; url: string }[] }
/** How far the research on a place is, and what it says so far */
export type Research = Omit<BundledResearch, 'says'> & { says: string };
/** A deck, with the blocked streams that can be opened from there */
export type PackDeck = Omit<BundledDeck, 'missing' | 'in_short' | 'name' | 'near' | 'about' | 'real' | 'research'> & { research?: Research; name: string; missing?: string; in_short?: string; near: string; about: string; real?: RealPlace };
/** A place that is not a game yet */
export type Planned = Omit<PlannedPlace, 'name' | 'about' | 'real' | 'research'> & { research?: Research; name: string; about: string; real?: RealPlace };
export type Start = NonNullable<PackDeck['starts']>[number];
export type Deck = PackDeck & { guide?: PackDeck['region']; opens?: { to: string; name: string; what: string; ladder: boolean; isRetired?: boolean; retiredFrom?: number; fromRules?: number; local?: { effect: string; source: string } }[]; roads?: { to: string; name: string; what: string; isRetired?: boolean }[] };
export type { InteractionCategory } from '../../../pack-tools/lib/interactions';

// ── Texts in one language ────────────────────────────────────────────────────
// In a pack a text can be in English and French. data/localize.ts picks one, so here they are plain strings.

export type LifeStage = Omit<PackLifeStage, 'name' | 'description'> & { name: string; description: string };
export type Relation = Omit<PackRelation, 'notes'> & { notes: string };
export type Taxon = Omit<PackTaxon, 'short_name' | 'common_name' | 'functional_description' | 'life_stages'> & { common_name: CommonName; short_name?: string };
export type Occurrence = Omit<PackOccurrence, 'functional_description' | 'keystone_description' | 'life_stages'> & {
  functional_description: string;
  keystone_description?: string;
  life_stages?: LifeStage[];
};

export type EcologicalStatusMode = 'all' | 'native_only' | 'non_native_invasive';

/**
 * A taxon joined with how it lives here. The top-level regional fields come from the first
 * enabled pack that has the species; `occurrences` holds every region.
 */
export interface Species extends Omit<Taxon, 'latin_name' | 'form' | keyof Occurrence>, Omit<Occurrence, 'taxon_id'> {
  /** Missing only for species groups */
  latin_name?: string;
  /** A word from FORMS or FORM_GROUPS in vocabulary.ts */
  form: string;
  occurrences?: Occurrence[];
}

export type SymbiosisStrength = Strength;

/** An interaction with its academic category, and the regions it was recorded in. */
export interface Symbiosis extends Omit<Interaction, 'regions' | 'notes'> {
  notes: string;
  type: InteractionCategory;
  regions?: string[];
}

// ── Life List ────────────────────────────────────────────────────────────────

export type FamiliarityTier = 'noticed' | 'familiar' | 'know-it-well' | 'steward';

export type FamiliarityBadge = 'seen' | 'recurring' | 'long-term' | 'wide-ranging';

export interface Sighting {
  id: string;
  speciesId: string;
  date: string; // ISO 8601: YYYY-MM-DD
  location?: string;
  habitatType?: string; // habitat context for Wide-ranging badge (Feature 7)
  notes?: string;
  conditions?: {
    weather?: 'sunny' | 'cloudy' | 'rainy' | 'snowy';
    time?: 'morning' | 'afternoon' | 'evening' | 'night';
  };
  createdAt: number; // timestamp
}

export interface LifeListEntry {
  speciesId: string;
  tier: FamiliarityTier;
  firstSightedDate?: string;
  sightingCount: number;
  lastUpdated: number;
}
