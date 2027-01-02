/**
 * Zod schemas for LivingPatch data (schema version 3).
 *
 * This file is the only definition of the data model. TypeScript types in both
 * `pack-tools` and `app` are inferred from it — do not hand-write copies.
 *
 *   The catalogue, written once for everyone:
 *     Taxon         what a species is, and how it usually lives   (taxa.json)
 *     Interaction   who does what to whom, and in which regions   (interactions.json)
 *   Packs, what people download (packs/*.json):
 *     Guide         every species of one region, with only what differs there
 *     Deck          the species and dangers one game uses, chosen from one guide
 *
 * The words used in them are in vocabulary.ts. All objects are strict: an unknown or misspelled field is an
 * error, not ignored.
 */

import { z } from 'zod';
import { EVENT_IDS } from './campaign-events.js';
import { INTERACTION_VERB_KEYS } from './interactions.js';
import {
  ANIMAL_PARTS, BEHAVIORS, CAMPAIGN_WORK, DIETS, EARLY_STAGES, FORMS, FORM_GROUPS, HABITATS, KEYSTONE_TYPES, LANDS, LAND_CHANGES, LAND_TYPES, LIGHTS, PLANT_PARTS, REGIONS, ROOT_DEPTHS, ROLES, SEASONS, SETBACK_IDS, SOIL_MOISTURE, OPENERS, WAYS, WOOD_KINDS, keysOf, replacements,
  type Language,
} from './vocabulary.js';

export const SCHEMA_VERSION = '3.0.0';

/** Format: category_slug (e.g., bird_pileated-woodpecker) */
const TAXON_ID_PATTERN = /^[a-z]+_[a-z0-9_-]+$/;
const PACK_ID_PATTERN = /^[a-z0-9_-]+$/;
const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/;

const TaxonId = z
  .string()
  .regex(TAXON_ID_PATTERN, 'ID must match pattern: category_slug (e.g., bird_pileated-woodpecker)');

/** One word from a list in vocabulary.ts. Says which word to use instead of an old one. */
function word<K extends string>(words: readonly [K, ...K[]], old: Map<string, string> = new Map()) {
  return z.enum(words, {
    errorMap: (_, ctx) => {
      const instead = old.get(String(ctx.data));
      return { message: instead ? `"${ctx.data}" is an old word. Use "${instead}"` : `"${ctx.data}" is not a word in vocabulary.ts` };
    },
  });
}

const listOf = <T extends z.ZodTypeAny>(item: T) => z.array(item).min(1, 'must not be empty. Leave the field out instead');

export const RegionSchema = word(keysOf(REGIONS));
const FormSchema = word([...keysOf(FORMS), ...keysOf(FORM_GROUPS)], replacements(FORMS));

export const ConservationStatusSchema = z.enum(['EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC', 'DD']);

/**
 * Standing in one region. 'n' native · 'nb' native bully · 'nnna' introduced but stable · 'i' invasive.
 * Packs omit the field for ordinary natives.
 */
export const EcologicalStatusSchema = z.enum(['n', 'nb', 'nnna', 'i']);

/** A plain English name, or `en` plus other language keys (e.g. `fr`). */
/** A text people read: English, or English and French. Use it for every new one. */
export const TextSchema = z.union([
  z.string().min(1),
  z.object({ en: z.string().min(1), fr: z.string().min(1).optional() } satisfies Record<Language, z.ZodTypeAny>).strict(),
]);

export const CommonNameSchema = TextSchema;

export const ImageSchema = z
  .object({
    url: z.string().url('Image URL must be a valid URL'),
    author: z.string().min(1),
    source_url: z.string().url().optional(),
    license: z.string().min(1).optional(),
    license_url: z.string().url().optional(),
    attribution: z.string().min(1).optional(),
  })
  .strict();

// ── How it lives ─────────────────────────────────────────────────────────────

const Month = z.number().int().min(1).max(12);

/** Stretches of the year, by month number. { from: 11, to: 2 } runs over New Year. */
export const MonthsSchema = listOf(z.object({ from: Month, to: Month }).strict());

export const LifeStageSchema = z
  .object({
    icon: z.string().optional(),
    name: TextSchema,
    description: TextSchema,
    months: MonthsSchema.optional(),
  })
  .strict();

/** Written on the taxon as it usually is, and again in a guide only where it differs. */
const livingFields = {
  functional_description: TextSchema.optional(),
  habitat: listOf(word(keysOf(HABITATS), replacements(HABITATS))).optional(),
  behavior: listOf(word(BEHAVIORS)).optional(),
  season: listOf(word(keysOf(SEASONS), replacements(SEASONS))).optional(),
  active_months: MonthsSchema.optional(),
  life_stages: z.array(LifeStageSchema).min(1).optional(),
};

// ── Evidence ─────────────────────────────────────────────────────────────────

export const EvidenceSchema = z
  .object({
    title: z.string().min(1),
    url: z.string().url(),
    /** The sentence that supports the claim, word for word. */
    quote: z.string().min(1).optional(),
  })
  .strict();

const PlantFactEvidenceSchema = EvidenceSchema.extend({ quote: z.string().min(1) }).strict();

// ── Taxon ────────────────────────────────────────────────────────────────────

export const TaxonSchema = z
  .object({
    id: TaxonId,
    /** Earlier IDs for the same species. Old links and life lists are resolved through these. */
    aliases: z.array(TaxonId).min(1).optional(),
    common_name: CommonNameSchema,
    /** An everyday name for the game, where the full one says little to most people */
    short_name: TextSchema.optional(),
    /** A tree or shrub whose roots hold a stream bank. In the game, a few kinds together stop a flood */
    holds_banks: z.boolean().optional(),
    /** A tree or shrub of country hedges. In the game, enough kinds join up the hedges, which stops muddy runoff. From the lists in "Le bocage" (Eau & Rivières de Bretagne) and "Le bocage en Bretagne" (2018), plus holly, gorse and broom from the sheet on hedge species, all on bretagne-environnement.fr */
    makes_hedge: z.literal(true).optional(),
    /** The source that says it lives or lays its eggs in clean gravel. In the game, mud washed into the stream drives it out */
    clean_gravel: EvidenceSchema.optional(),
    /** An animal that dams streams. In the game, enough of them wet the ground */
    builds_dams: z.literal(true).optional(),
    /** Eats deer fawns: with one here the game's herd grows more slowly */
    hunts_fawns: z.literal(true).optional(),
    latin_name: z.string().min(1),
    form: FormSchema,
    diet: listOf(word(keysOf(DIETS), replacements(DIETS))).optional(),
    ecological_role: word(ROLES).optional(),
    taxonomic_group: z.string().min(1).optional(),
    ...livingFields,
    /** Only for plants: the light it grows well in, from the NC State plant database. See pack-tools/README.md */
    light: listOf(z.enum(keysOf(LIGHTS))).optional(),
    image: ImageSchema.optional(),
    conservation_status: ConservationStatusSchema.optional(),
    /** The source that says it sometimes multiplies until it strips plants. In the game it runs wild without a hunter */
    outbreaks: EvidenceSchema.optional(),
    /** Only for pests: the source that says what eats it can't stop it alone. In long games birds slow it, and never drive it out */
    only_slowed: EvidenceSchema.optional(),
    /** How it travels to a pond by itself, and the source that says so. A deck's `neighbors` say where from */
    arrives: EvidenceSchema.extend({ by: z.enum(WAYS) }).strict().optional(),
    /** The source that says it takes nest boxes. For those that nest in holes they don't make, so not for woodpeckers */
    nest_boxes: EvidenceSchema.optional(),
    /** The source that says it eats enough tree seedlings to slow the trees that grow into a meadow */
    eats_seedlings: EvidenceSchema.optional(),
  })
  .strict();

/** Imported datasets only. Individual evidence links stay on the records. */
const datasets = z.array(z.string().min(1)).optional();

export const TaxaFileSchema = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    datasets,
    taxa: z.array(TaxonSchema),
  })
  .strict();

// ── Guide entry ──────────────────────────────────────────────────────────────

/** A species in a guide. Being listed means it is found there; everything else says how it differs or stands there. */
export const GuideSpeciesSchema = z
  .object({
    id: TaxonId,
    status: EcologicalStatusSchema.optional(),
    ...livingFields,
    /** Only stored when true — absence means non-keystone */
    is_keystone: z.literal(true).optional(),
    keystone_type: word(keysOf(KEYSTONE_TYPES)).optional(),
    keystone_description: TextSchema.optional(),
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
    /**
     * Only for plants: how much it grows in wetlands here, from OBL (nearly always) to UPL (nearly never).
     * From the National Wetland Plant List for this region, as shown on USDA PLANTS. Left out when not rated.
     */
    wetland_rating: z.enum(['OBL', 'FACW', 'FAC', 'FACU', 'UPL']).optional(),
    soil: z.object({ values: listOf(word(SOIL_MOISTURE)), evidence: PlantFactEvidenceSchema }).strict().optional(),
    shade: z.object({ values: listOf(word(keysOf(LIGHTS))), evidence: PlantFactEvidenceSchema }).strict().optional(),
    root_depth: z.object({ value: word(ROOT_DEPTHS), evidence: PlantFactEvidenceSchema }).strict().optional(),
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
    /** Where it holds. Both species must be in the guide of each. */
    regions: listOf(RegionSchema),
    /** Only with several targets. 'any' = one is enough. 'all' = every one is needed. */
    fulfillment: z.enum(['any', 'all']).optional(),
    /** What is eaten, when it is not the whole: a crow takes the eggs of a goose. True of every target. */
    takes: listOf(z.enum([...keysOf(ANIMAL_PARTS), ...keysOf(PLANT_PARTS)])).optional(),
    /** Only when the young do it and the adults don't: a tadpole eats algae. */
    by: z.enum(keysOf(EARLY_STAGES)).optional(),
    strength: StrengthSchema,
    notes: TextSchema,
    confidence: ConfidenceSchema.optional(),
    evidence: z.array(EvidenceSchema).min(1).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.fulfillment !== undefined && value.targets.length === 1) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'fulfillment needs more than one target' });
    }
    for (const part of value.takes ?? []) {
      const verb = part in ANIMAL_PARTS ? 'eats' : 'eats_plant';
      if (value.verb !== verb) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `takes "${part}" only goes with ${verb}` });
    }
    if (value.targets.includes(value.source)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'a species cannot interact with itself' });
    }
    if ((value.confidence === undefined) !== (value.evidence === undefined)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'confidence and evidence must be given together' });
    }
  });

// ── Groups, relations, packs ─────────────────────────────────────────────────

export const InteractionsFileSchema = z
  .object({ schemaVersion: z.literal(SCHEMA_VERSION), datasets, interactions: z.array(InteractionSchema) })
  .strict();

export const TaxonomicGroupSchema = z
  .object({
    id: TaxonId,
    label: TextSchema,
    common_traits: TextSchema,
    notes: z.string().optional(),
  })
  .strict();

export const RelationSchema = z
  .object({
    type: z.string().min(1),
    members: z.array(TaxonId).min(2, 'Relation must have at least 2 members'),
    notes: TextSchema,
  })
  .strict();

/** All that is recorded in one region. Each region has one guide, so everyone who has it has the same. */
export const GuideSchema = z
  .object({
    region: RegionSchema,
    species: z.array(GuideSpeciesSchema).min(1),
    taxonomic_groups: z.array(TaxonomicGroupSchema).default([]),
    relations: z.array(RelationSchema).default([]),
  })
  .strict();

/**
 * Another way a long game in a place can begin: what is there on the first turn, and a job of its own in the first
 * chapter. Its ID becomes part of the seed of a saved game, so never rename one or change what it begins with
 */
export const StartSchema = z
  .object({
    id: z.string().regex(/^[a-z]+(_[a-z]+)*$/),
    name: z.string().min(1),
    icon: z.string().min(1),
    /** What happened here, for the player to choose by. `source` backs it */
    about: z.string().min(1),
    source: z.string().url(),
    /** What to do about it in the first chapter */
    job: z.string().min(1),
    /** The goal that is only in the first chapter of this start. The app knows what each means */
    goal: z.enum(['bank', 'few_deer', 'grassland', 'open', 'settle_water', 'clear']),
    /** One of the lands of the deck, where it has more than one */
    land: word(LANDS).optional(),
    /** Comes first */
    setback: word(SETBACK_IDS).optional(),
    species: z.array(TaxonId).min(1),
    weeds: z.array(TaxonId).min(1).optional(),
    herd: z.number().int().positive().optional(),
    /** Steps, as in the app: 0 meadow to 3 pond, and 0 open to 3 young woods */
    water: z.number().int().min(0).max(3).optional(),
    woody: z.number().int().min(0).max(3).optional(),
  })
  .strict();

/** Sources behind a patch; fictional places use real-world analogues rather than a real site. */
export const RealPlaceSchema = z
  .object({ fictional: z.boolean().optional(), facts: listOf(TextSchema), links: listOf(z.object({ title: TextSchema, url: z.string().url() }).strict()) })
  .strict();

/** How far the place sheet in docs/sheets is, and in a sentence or two what it found or still looks for */
export const ResearchSchema = z
  .object({ step: z.enum(['started', 'done']), says: TextSchema, sheet: z.string().url().optional() })
  .strict()
  .refine(r => r.step !== 'done' || !!r.sheet, { message: 'Link the finished place sheet', path: ['sheet'] });

/** A place to play: which species of a guide take part, and what can go wrong. The rules themselves are in the app. */
export const DeckSchema = z
  .object({
    state: z.enum(['published', 'development']),
    missing: TextSchema.optional(),
    research: ResearchSchema.optional(),
    id: z.string().regex(PACK_ID_PATTERN),
    name: TextSchema,
    /** What is different here, in one line, for a player who chooses between places */
    in_short: TextSchema.optional(),
    /** Where that is, for people who don't know it: "near Philadelphia" */
    near: TextSchema,
    /** The guide it is chosen from */
    region: RegionSchema,
    /** A patch can use a coastal guide while appearing on an adjoining map. */
    map_region: RegionSchema.optional(),
    /** A story-only deck is not offered in Skirmish or the archive. */
    campaign_only: z.literal(true).optional(),
    settlement: z.object({
      species: TaxonId,
      plankton: z.record(TaxonId, EvidenceSchema),
    }).strict().optional(),
    /** Work offered by a story campaign patch, and reasons for deliberately omitted work. */
    campaign_tools: z.object({
      available: z.array(word(CAMPAIGN_WORK)),
      absent: z.array(z.object({ id: word(CAMPAIGN_WORK), reason: z.string().min(1) }).strict()).default([]),
    }).strict().refine(tools => {
      const ids = [...tools.available, ...tools.absent.map(a => a.id)];
      return new Set(ids).size === ids.length;
    }, 'List each campaign tool only once').optional(),
    /** How the list was made, where from, and when */
    about: TextSchema,
    source: z.string().url(),
    checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    real: RealPlaceSchema.optional(),
    /** The kinds of land, which take turns by day, and the setbacks that take turns on each */
    lands: listOf(z.object({ land: word(LANDS), setbacks: listOf(word(SETBACK_IDS)),
      /** Only in long games, after the opening deal. They come after the first setback */
      long_setbacks: listOf(word(SETBACK_IDS)).optional(),
      /** What this land is at the usual start, what kind of wood where it is one, and what can change it. No rule reads these yet */
      begins_as: word(keysOf(LAND_TYPES)).optional(), wood: word(keysOf(WOOD_KINDS)).optional(), changes: listOf(word(keysOf(LAND_CHANGES))).optional() }).strict()),
    /** The animal that multiplies and eats the plants. It is not a card. */
    grazer: TaxonId.optional(),
    /** Usual turns between new invaders in continuing games. */
    invader_every: z.number().int().positive().optional(),
    /** Overrides for roaming grazers. One plant per threshold reached. */
    grazing: z.object({
      start: z.number().int().nonnegative().optional(),
      capacity: z.number().int().positive().optional(),
      births: z.number().positive().optional(),
      daily_births: z.number().positive().optional(),
      immigration: z.number().nonnegative().optional(),
      thresholds: z.array(z.number().int().positive()).optional(),
      bite: z.number().int().positive().optional(),
    }).strict().optional(),
    /** Which species live here. Left out where they are those of another deck */
    species: z.array(TaxonId).default([]),
    /** Another place with the same life, in the same pack and guide. Such a place is only on the map, since single patches have the other */
    life_of: z.string().min(1).optional(),
    /** What is here before the player does anything, instead of a few plants. Animals only stay if their needs are met */
    begins_with: z.object({ species: z.array(TaxonId).min(1), weeds: z.array(TaxonId) }).strict().optional(),
    /** Other ways a long game can begin here, besides the usual one */
    starts: z.array(StartSchema).min(1).optional(),
    /** On the map a place has one land and one start. A new game there takes this start, and goes by this name. Single patches keep them all */
    on_map: z.object({ name: z.string().min(1), start: z.string().min(1) }).strict().optional(),
    /** Column and row on the map of places. A drawing like a metro map, so not where it really is */
    map_spot: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]),
    /** Any one of these opens the place, in the player's patch at `place`. `about` says why, and what is made up. A place without it is one to begin with */
    waits_for: z.array(z.object({ place: z.string().min(1), what: z.enum(OPENERS), about: z.string().min(1) }).strict()).min(1).optional(),
    /** Places next to this one, and the species that come over from them by themselves, without a card. Each needs `arrives` */
    neighbors: z.array(z.object({ name: z.string().min(1), icon: z.string().min(1), species: z.array(TaxonId).min(1) }).strict()).min(1).optional(),
    /** A barrier on the place's own creek, not a connection to another place. */
    barriers: z.array(z.object({
      id: z.string().regex(PACK_ID_PATTERN), what: z.string().min(1), effect: z.string().min(1), source: z.string().url(),
      from_rules: z.number().int().positive(),
    }).strict()).min(1).optional(),
  })
  .strict()
  .refine(d => d.state !== 'development' || !!d.missing, { message: 'Describe what is missing in this development deck', path: ['missing'] })
  .refine(d => d.species.length > 0 || !!d.life_of, { message: 'List the species, or name the deck they are those of', path: ['species'] });

/** Two decks that a player's patches can connect, in both directions, and how life gets between them */
export const PathSchema = z
  .object({
    between: z.tuple([z.string().min(1), z.string().min(1)]),
    by: listOf(z.enum(WAYS)),
    /** Why these two can be linked, and what is made up about it */
    about: z.string().min(1),
    /**
     * The stream between them is blocked until the player opens it from the other place. Then what travels by stream
     * can cross, and `brings` come by themselves in every new game at `to`, also those not in its deck
     */
    opens: z
      .object({
        to: z.string().min(1), what: z.string().min(1), brings: z.array(TaxonId).min(1), about: z.string().min(1), source: z.string().url(),
        retired_from: z.number().int().positive().optional(),
        /** The cheaper way past, which leaves the barrier where it is. Only some of what `brings` lists gets up it */
        ladder: z.object({ name: z.string().min(1), brings: z.array(TaxonId).min(1), about: z.string().min(1), source: z.string().url() }).strict().optional(),
      })
      .strict()
      .optional(),
    /** A stream that older games could open and new ones don't offer. Kept so that they replay */
    once_opened: z.object({ to: z.string().min(1), what: z.string().min(1) }).strict().optional(),
    /** What keeps animals from walking across, until the player makes a wildlife corridor. Left out where the places are too far apart. It is always made up */
    road: z.object({ what: z.string().min(1) }).strict().optional(),
    /** Another place now lies between the two. Kept so that older games replay, but the map doesn't show or use it */
    is_past: z.literal(true).optional(),
  })
  .strict();

/** A story told by places one after another, drawn as a line on the map. Each two in a row need a path */
export const LineSchema = z
  .object({ name: z.string().min(1), about: z.string().min(1), stops: z.array(z.string().min(1)).min(2) })
  .strict();

/**
 * One mission of a campaign: a place, played until a chapter ends. A place that comes again goes on with the same patch.
 * IDs of steps and choices are kept in saved campaigns, so never rename one
 */
export const CampaignStepSchema = z
  .object({
    id: z.string().regex(/^[a-z]+(_[a-z]+)*$/),
    season: TextSchema,
    name: TextSchema,
    icon: z.string().min(1),
    /** A deck, and on the first visit one of its starts */
    place: z.string().min(1),
    start: z.string().min(1).optional(),
    /** The chapter of the long game that it plays. On each visit the next one */
    chapter: z.number().int().positive(),
    /** Story beats may replace the chapter's ordinary goals instead of adding to them. */
    replace_goals: z.literal(true).optional(),
    /** Goals besides those of the chapter, or in place of matching kinds, unless replace_goals is set. */
    goals: z.array(z.discriminatedUnion('kind', [
      z.object({ kind: z.enum(['animals', 'backup', 'thriving', 'pillars', 'top_hunters', 'water_life', 'bank_kinds']), count: z.number().int().positive() }).strict(),
      z.object({ kind: z.enum(['clear', 'calm', 'weed_free']), turns: z.number().int().positive() }).strict(),
      z.object({ kind: z.literal('quiet'), turns: z.number().int().positive(), animals: z.number().int().positive(), most: z.number().int().nonnegative() }).strict(),
      z.object({ kind: z.enum(['dry_open', 'dry_trees', 'dry_pond', 'rotation', 'refuge', 'pond_edge', 'pond_access']) }).strict(),
      z.object({ kind: z.literal('few_deer'), most: z.number().int().positive() }).strict(),
      z.object({ kind: z.enum(['storm', 'bank', 'looked_after']) }).strict(),
    ])).optional(),
    before: TextSchema,
    after: TextSchema,
    /** What happened there since, if (or unless) that was chosen before, or is how an earlier mission ended */
    events: z.array(z.object({ event: z.enum(EVENT_IDS), if: z.string().optional(), unless: z.string().optional(), about: z.string().min(1), source: z.string().url().optional() }).strict()).optional(),
    /** One decision for the whole valley, before the next mission */
    choice: z.object({ ask: z.string().min(1), options: z.array(z.object({ id: z.string().regex(/^[a-z]+(_[a-z]+)*$/), name: z.string().min(1), icon: z.string().min(1), about: z.string().min(1) }).strict()).min(2) }).strict().optional(),
  })
  .strict();

/** A story of missions in several places, played in order */
export const CampaignSchema = z
  .object({ id: z.string().regex(PACK_ID_PATTERN), story: z.literal(true).optional(), name: z.string().min(1), about: z.string().min(1), steps: z.array(CampaignStepSchema).min(1), next: z.string().min(1).optional(), end: z.string().min(1) })
  .strict();

/** A place that is not a game yet: being made, or only an idea. `about` says what the player would do there */
export const PlannedPlaceSchema = z
  .object({ name: TextSchema, icon: z.string().min(1), region: RegionSchema, map_spot: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]), state: z.literal('idea'), about: TextSchema, real: RealPlaceSchema.optional(), research: ResearchSchema.optional() })
  .strict();

export const PackMetadataSchema = z
  .object({
    id: z.string().regex(PACK_ID_PATTERN, 'Pack ID must contain only lowercase letters, numbers, hyphens, and underscores'),
    datasets,
    createdDate: z.string().datetime('createdDate must be a valid ISO 8601 datetime'),
    author: z.string().min(1),
    version: z.string().regex(SEMVER_PATTERN, 'Version must match semantic versioning (e.g., 1.0.0)'),
    schemaVersion: z.literal(SCHEMA_VERSION),
    description: z.string().min(1),
    /** Drafts are validated but only bundled with INCLUDE_DRAFTS=true */
    status: z.enum(['published', 'draft']).default('published'),
  })
  .strict();

export const PackSchema = z
  .object({
    metadata: PackMetadataSchema,
    guides: z.array(GuideSchema).default([]),
    decks: z.array(DeckSchema).default([]),
    paths: z.array(PathSchema).default([]),
    lines: z.array(LineSchema).default([]),
    planned: z.array(PlannedPlaceSchema).default([]),
    campaigns: z.array(CampaignSchema).default([]),
  })
  .strict();

/** `shown` is set by the app, never in the data: the language to show the name in */
export type CommonName = string | ({ en: string } & Partial<Record<Language, string>> & { shown?: Language });
export type ConservationStatus = z.infer<typeof ConservationStatusSchema>;
export type EcologicalStatus = z.infer<typeof EcologicalStatusSchema>;
export type LifeStage = z.infer<typeof LifeStageSchema>;
export type Taxon = z.infer<typeof TaxonSchema>;
export type TaxaFile = z.infer<typeof TaxaFileSchema>;
export type Months = z.infer<typeof MonthsSchema>;
export type GuideSpecies = z.infer<typeof GuideSpeciesSchema>;
export type Guide = z.infer<typeof GuideSchema>;
export type Evidence = z.infer<typeof EvidenceSchema>;
export type Confidence = z.infer<typeof ConfidenceSchema>;
export type Text = z.infer<typeof TextSchema>;
export type Strength = z.infer<typeof StrengthSchema>;
export type Interaction = z.infer<typeof InteractionSchema>;
export type TaxonomicGroup = z.infer<typeof TaxonomicGroupSchema>;
export type Relation = z.infer<typeof RelationSchema>;
export type Deck = z.infer<typeof DeckSchema>;
export type Path = z.infer<typeof PathSchema>;
export type Campaign = z.infer<typeof CampaignSchema>;
export type PlannedPlace = z.infer<typeof PlannedPlaceSchema>;
export type Research = z.infer<typeof ResearchSchema>;
export type Line = z.infer<typeof LineSchema>;
export type PackMetadata = z.infer<typeof PackMetadataSchema>;
export type Pack = z.infer<typeof PackSchema>;

/** How a species lives in one region: its guide entry, filled in with what is usual for it. */
export interface Occurrence extends Omit<GuideSpecies, 'id' | 'functional_description'> {
  taxon_id: string;
  region: string;
  functional_description: Text;
}

/** What the app downloads: the guides and decks of a pack, with everything they need from the catalogue. */
export interface BundledPack {
  metadata: PackMetadata;
  taxa: Taxon[];
  data: {
    occurrences: Occurrence[];
    taxonomic_groups: (TaxonomicGroup & { region: string })[];
    interactions: Interaction[];
    relations: Relation[];
    decks: Deck[];
    paths: Path[];
    lines: Line[];
    planned: PlannedPlace[];
    campaigns: Campaign[];
  };
}
