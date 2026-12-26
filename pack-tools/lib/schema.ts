/**
 * Zod schemas for LivingPatch data (schema version 2).
 *
 * This file is the only definition of the data model. TypeScript types in both
 * `pack-tools` and `app` are inferred from it — do not hand-write copies.
 *
 *   Taxon       what a species is, everywhere   (pack-tools/taxa.json)
 *   Occurrence  how it lives in one region      (packs/*.data.occurrences)
 *   Interaction who does what to whom           (packs/*.data.interactions)
 *
 * All objects are strict: an unknown or misspelled field is an error, not ignored.
 */

import { z } from 'zod';
import { INTERACTION_VERB_KEYS } from './interactions.js';

export const SCHEMA_VERSION = '2.0.0';

/** Format: category_slug (e.g., bird_pileated-woodpecker) */
const TAXON_ID_PATTERN = /^[a-z]+_[a-z0-9_-]+$/;
const PACK_ID_PATTERN = /^[a-z0-9_-]+$/;
const REGION_PATTERN = /^[a-z0-9_]+$/;
const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/;

/** Values that were renamed or consolidated. Storing one is an error. */
const DEPRECATED_VALUES: Record<string, string> = {
  insect_eater: 'insectivore',
  fruit_eater: 'frugivore',
  seed_eater: 'granivore',
  nectar_feeder: 'nectarivore',
  nectivore: 'nectarivore',
  plant_sap_feeder: 'sap_feeder',
  invertebrate_eater: 'invertivore',
  disturbed_areas: 'disturbed_site',
  rocky_slopes: 'rocky_slope',
  migratory_seasonal: 'migratory',
  colony_forming: 'colonial',
  mast_producing: 'mast_producer',
};

const TaxonId = z
  .string()
  .regex(TAXON_ID_PATTERN, 'ID must match pattern: category_slug (e.g., bird_pileated-woodpecker)');

const slugList = () =>
  z
    .array(
      z.string().min(1).superRefine((value, ctx) => {
        const canonical = DEPRECATED_VALUES[value];
        if (canonical) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `deprecated value "${value}" — use "${canonical}" instead`,
          });
        }
      }),
    )
    .min(1, 'must not be empty — omit the field instead');

export const ConservationStatusSchema = z.enum(['EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC', 'DD']);

/**
 * Standing in one region. 'n' native · 'nb' native bully · 'nnna' introduced but stable · 'i' invasive.
 * Packs omit the field for ordinary natives.
 */
export const EcologicalStatusSchema = z.enum(['n', 'nb', 'nnna', 'i']);

/** A plain English name, or `en` plus other language keys (e.g. `fr`). */
export const CommonNameSchema = z.union([
  z.string().min(1),
  z.object({ en: z.string().min(1) }).catchall(z.string()),
]);

export const ImageSchema = z
  .object({
    url: z.string().url('Image URL must be a valid URL'),
    author: z.string().min(1),
    source_url: z.string().url().optional(),
  })
  .strict();

// ── Taxon ────────────────────────────────────────────────────────────────────

export const TaxonSchema = z
  .object({
    id: TaxonId,
    /** Earlier IDs for the same species. Old links and life lists are resolved through these. */
    aliases: z.array(TaxonId).min(1).optional(),
    common_name: CommonNameSchema,
    /** An everyday name for the game, where the full one says little to most people */
    short_name: z.string().min(1).optional(),
    latin_name: z.string().min(1),
    form: z.string().min(1),
    diet: slugList().optional(),
    ecological_role: z.string().min(1).optional(),
    taxonomic_group: z.string().min(1).optional(),
    image: ImageSchema.optional(),
    conservation_status: ConservationStatusSchema.optional(),
  })
  .strict();

export const TaxaFileSchema = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    taxa: z.array(TaxonSchema),
  })
  .strict();

// ── Evidence ─────────────────────────────────────────────────────────────────

export const EvidenceSchema = z
  .object({
    title: z.string().min(1),
    url: z.string().url(),
    /** The sentence that supports the claim, word for word. */
    quote: z.string().min(1).optional(),
  })
  .strict();

// ── Occurrence ───────────────────────────────────────────────────────────────

export const LifeStageSchema = z
  .object({
    icon: z.string().optional(),
    name: z.string().min(1),
    description: z.string().min(1),
    months: z.array(z.string()).optional(),
  })
  .strict();

export const OccurrenceSchema = z
  .object({
    taxon_id: TaxonId,
    region: z.string().regex(REGION_PATTERN),
    status: EcologicalStatusSchema.optional(),
    habitat: slugList().optional(),
    behavior: slugList().optional(),
    season: slugList().optional(),
    active_months: z.array(z.string()).min(1).optional(),
    functional_description: z.string().min(1),
    life_stages: z.union([z.array(LifeStageSchema).min(1), z.array(z.string()).min(1)]).optional(),
    /** Only stored when true — absence means non-keystone */
    is_keystone: z.literal(true).optional(),
    keystone_type: z.string().min(1).optional(),
    keystone_description: z.string().min(1).optional(),
    /**
     * How well people here are likely to know it. A judgement, not a finding. Leave it out when the name
     * alone says what it is, as for most species. The game deals mostly familiar ones and few discoveries.
     */
    familiarity: z.enum(['familiar', 'discovery']).optional(),
    /**
     * Only for plants that deer damage badly, with the source that says so. Without it a plant is either
     * safer or not rated.
     */
    deer_damage: EvidenceSchema.optional(),
  })
  .strict();

// ── Interaction ──────────────────────────────────────────────────────────────

/**
 * documented  a cited source says this about these species
 * inferred    a cited source supports it for a close relative or the wider group
 * (absent)    no source has been recorded yet
 */
export const ConfidenceSchema = z.enum(['documented', 'inferred']);

export const StrengthSchema = z.enum(['critical', 'important', 'incidental']);

export const InteractionSchema = z
  .object({
    verb: z.enum(INTERACTION_VERB_KEYS),
    /** The species that acts or benefits */
    source: TaxonId,
    targets: z.array(TaxonId).min(1, 'must have at least one target'),
    /** Only with several targets. 'any' = one is enough. 'all' = every one is needed. */
    fulfillment: z.enum(['any', 'all']).optional(),
    /** Only when the claim is about one life stage: the name of a stage listed on that species. */
    source_stage: z.string().min(1).optional(),
    target_stage: z.string().min(1).optional(),
    strength: StrengthSchema,
    notes: z.string().min(1),
    confidence: ConfidenceSchema.optional(),
    evidence: z.array(EvidenceSchema).min(1).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.fulfillment !== undefined && value.targets.length === 1) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'fulfillment needs more than one target' });
    }
    if (value.target_stage !== undefined && value.targets.length > 1) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'target_stage needs a single target' });
    }
    if (value.targets.includes(value.source)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'a species cannot interact with itself' });
    }
    if ((value.confidence === undefined) !== (value.evidence === undefined)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'confidence and evidence must be given together' });
    }
  });

// ── Groups, relations, packs ─────────────────────────────────────────────────

export const TaxonomicGroupSchema = z
  .object({
    id: TaxonId,
    label: z.string().min(1),
    common_traits: z.string().min(1),
    notes: z.string().optional(),
  })
  .strict();

export const RelationSchema = z
  .object({
    type: z.string().min(1),
    members: z.array(TaxonId).min(2, 'Relation must have at least 2 members'),
    notes: z.string().min(1),
  })
  .strict();

/** Somewhere a game can be set, with the species recorded there. */
export const PlaceSchema = z
  .object({
    id: z.string().regex(PACK_ID_PATTERN),
    name: z.string().min(1),
    /** Where that is, for people who don't know it: "near Philadelphia" */
    near: z.string().min(1),
    /** The region whose occurrences this place uses */
    region: z.string().regex(REGION_PATTERN),
    /** How the list was made, where from, and when */
    about: z.string().min(1),
    source: z.string().url(),
    checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    species: z.array(TaxonId).min(1),
  })
  .strict();

export const PackMetadataSchema = z
  .object({
    id: z.string().regex(PACK_ID_PATTERN, 'Pack ID must contain only lowercase letters, numbers, hyphens, and underscores'),
    createdDate: z.string().datetime('createdDate must be a valid ISO 8601 datetime'),
    author: z.string().min(1),
    version: z.string().regex(SEMVER_PATTERN, 'Version must match semantic versioning (e.g., 1.0.0)'),
    schemaVersion: z.literal(SCHEMA_VERSION),
    description: z.string().min(1),
    /** Drafts are validated but only bundled with INCLUDE_DRAFTS=true */
    status: z.enum(['published', 'draft']).default('published'),
  })
  .strict();

export const PackDataSchema = z
  .object({
    occurrences: z.array(OccurrenceSchema),
    taxonomic_groups: z.array(TaxonomicGroupSchema).default([]),
    interactions: z.array(InteractionSchema).default([]),
    relations: z.array(RelationSchema).default([]),
    places: z.array(PlaceSchema).default([]),
  })
  .strict();

export const PackSchema = z.object({ metadata: PackMetadataSchema, data: PackDataSchema }).strict();

export type CommonName = z.infer<typeof CommonNameSchema>;
export type ConservationStatus = z.infer<typeof ConservationStatusSchema>;
export type EcologicalStatus = z.infer<typeof EcologicalStatusSchema>;
export type LifeStage = z.infer<typeof LifeStageSchema>;
export type Taxon = z.infer<typeof TaxonSchema>;
export type TaxaFile = z.infer<typeof TaxaFileSchema>;
export type Occurrence = z.infer<typeof OccurrenceSchema>;
export type Evidence = z.infer<typeof EvidenceSchema>;
export type Confidence = z.infer<typeof ConfidenceSchema>;
export type Strength = z.infer<typeof StrengthSchema>;
export type Interaction = z.infer<typeof InteractionSchema>;
export type TaxonomicGroup = z.infer<typeof TaxonomicGroupSchema>;
export type Relation = z.infer<typeof RelationSchema>;
export type Place = z.infer<typeof PlaceSchema>;
export type PackMetadata = z.infer<typeof PackMetadataSchema>;
export type PackData = z.infer<typeof PackDataSchema>;
export type Pack = z.infer<typeof PackSchema>;

/** What the app downloads: a pack plus the taxa it refers to. */
export interface BundledPack extends Pack {
  taxa: Taxon[];
}
