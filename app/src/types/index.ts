/**
 * The data model is defined once, in pack-tools/lib/schema.ts. These are the app's views of it.
 */
import type {
  CommonName,
  ConservationStatus,
  EcologicalStatus,
  Interaction,
  LifeStage,
  Occurrence,
  Relation,
  Strength,
  Taxon,
} from '../../../pack-tools/lib/schema';
import type { InteractionCategory } from '../../../pack-tools/lib/interactions';

export type { CommonName, ConservationStatus, EcologicalStatus, LifeStage, Occurrence, Relation, Taxon };
export type { Confidence, Evidence } from '../../../pack-tools/lib/schema';
export type { InteractionCategory, InteractionVerb } from '../../../pack-tools/lib/interactions';

export type EcologicalStatusMode = 'all' | 'native_only' | 'non_native_invasive';

/**
 * A taxon joined with how it lives here. The top-level regional fields come from the first
 * enabled pack that has the species; `occurrences` holds every region.
 */
export interface Species extends Omit<Taxon, 'latin_name'>, Omit<Occurrence, 'taxon_id'> {
  /** Missing only for species groups */
  latin_name?: string;
  occurrences?: Occurrence[];
}

export type SymbiosisStrength = Strength;

/** An interaction with its academic category, and the regions it was recorded in. */
export interface Symbiosis extends Interaction {
  type: InteractionCategory;
  regions?: string[];
}

export interface DiagramNode {
  id: string;
  name: string;
  depth: number;
  relationshipType?: string;
  val?: number;
  x?: number;
  y?: number;
}

export interface DiagramLink {
  source: string;
  target: string;
  relationshipType: string;
  directional?: boolean;
}

export interface ForceGraphData {
  nodes: DiagramNode[];
  links: DiagramLink[];
}

export interface BubbleTreeNode {
  id: string;
  name: string;
  type: 'focal' | 'category' | 'species';
  relationshipType?: string;
  children?: BubbleTreeNode[];
}

export interface HierarchyInput {
  id: string;
  name: string;
  type: 'focal' | 'category' | 'species';
  relationshipType?: string;
  children?: HierarchyInput[];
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
