/**
 * The data model is defined once, in pack-tools/lib/schema.ts. These are the app's views of it.
 */
import type {
  Campaign,
  CommonName,
  ConservationStatus,
  EcologicalStatus,
  Interaction,
  LifeStage,
  Months,
  Occurrence,
  Deck as PackDeck,
  Path,
  Line,
  Relation,
  Strength,
  Taxon,
} from '../../../pack-tools/lib/schema';
import type { InteractionCategory } from '../../../pack-tools/lib/interactions';

export type { Campaign, CommonName, ConservationStatus, EcologicalStatus, LifeStage, Months, Occurrence, Path, Line, Relation, Taxon };
/** A deck, with the blocked streams that can be opened from there */
export type Start = NonNullable<PackDeck['starts']>[number];
export type Deck = PackDeck & { opens?: { to: string; name: string }[]; roads?: { to: string; name: string; what: string }[] };
export type CampaignStep = Campaign['steps'][number];
export type { Confidence, Evidence } from '../../../pack-tools/lib/schema';
export type { InteractionCategory, InteractionVerb } from '../../../pack-tools/lib/interactions';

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
export interface Symbiosis extends Omit<Interaction, 'regions'> {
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
