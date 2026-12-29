/**
 * Every word the data may use, defined once. The schema rejects anything else, and the app's labels,
 * filters and game lands are worked out from here. Verbs have their own file: interactions.ts.
 *
 * Adding a word: use one that is here if it fits. Add a new one only when three species need it, or when it
 * changes a filter or the game. Lowercase and singular, with underscores. Never say the same thing in two fields.
 */

/** The languages species texts can be written in. English is always there; the app falls back to it. */
export const LANGUAGES = {
  en: { label: 'English' },
  fr: { label: 'Français' },
} as const;
export type Language = keyof typeof LANGUAGES;

/** The areas we have a guide for. A plain list: no area is inside another, and the app never assumes so. */
export const REGIONS = {
  northeast_pa: { label: 'Eastern Pennsylvania' },
  maryland_to_maine: { label: 'Maryland to Maine' },
  france: { label: 'France' },
  florida: { label: 'Florida' },
} as const;

/** The kinds of land a patch can be on */
/** `beaver_pond` changes during a game, so it has no habitats of its own: see water.ts in the app. So does `old_field`: see growth.ts. `hedgerows` are fields between hedges, with a stream, so life of all three belongs */
export const LANDS = ['woods', 'meadow', 'creek', 'marsh', 'beaver_pond', 'old_field', 'shady_woods', 'hedgerows', 'intertidal'] as const;
export type Land = (typeof LANDS)[number];

/** What can go wrong late in a game. The rules are in the app (setbacks.ts); a deck says which it has. */
export const SETBACK_IDS = ['blight', 'flood', 'drought', 'dam_break', 'dry_year', 'runoff', 'poor_settlement'] as const;

/** How life gets from one place to another by itself */
export const WAYS = ['water', 'air', 'birds', 'stream', 'land'] as const;
export type Way = (typeof WAYS)[number];

/** What has to happen in one patch before another place opens */
export const OPENERS = ['chapter_2', 'living_bank', 'forest_birds', 'shared_nursery'] as const;
export type Opener = (typeof OPENERS)[number];

/** The light a plant grows well in. The hours are those of the NC State plant database */
export const LIGHTS = {
  sun: { label: 'Full sun' },
  part_shade: { label: 'Part shade' },
  dappled: { label: 'Dappled shade' },
  shade: { label: 'Deep shade' },
} as const;
export type Light = keyof typeof LIGHTS;

/** What is eaten of an animal, when a link is only about that */
export const ANIMAL_PARTS = {
  eggs: { label: 'eggs' },
  chicks: { label: 'chicks' },
  goslings: { label: 'goslings' },
  ducklings: { label: 'ducklings' },
  fawns: { label: 'fawns' },
  calves: { label: 'calves' },
  tadpoles: { label: 'tadpoles' },
  caterpillars: { label: 'caterpillars' },
  larvae: { label: 'larvae' },
  young: { label: 'young' },
  /** The animal itself is not harmed */
  droppings: { label: 'droppings' },
} as const;

/** What is eaten of a plant. Seeds, fruit, nectar and sap have verbs of their own, for when a link is only about them */
export const PLANT_PARTS = {
  leaves: { label: 'leaves' },
  fallen_leaves: { label: 'fallen leaves' },
  twigs: { label: 'twigs' },
  bark: { label: 'bark' },
  wood: { label: 'wood' },
  buds: { label: 'buds' },
  flowers: { label: 'flowers' },
  seeds: { label: 'seeds' },
  shoots: { label: 'shoots' },
  seedlings: { label: 'seedlings' },
  roots: { label: 'roots' },
  rootstocks: { label: 'rootstocks' },
  corms: { label: 'corms' },
  tubers: { label: 'tubers' },
} as const;

/** The stage of life in which a species does something it does not do later */
export const EARLY_STAGES = {
  caterpillar: { label: 'caterpillar', many: 'caterpillars' },
  larva: { label: 'larva', many: 'larvae' },
  nymph: { label: 'nymph', many: 'nymphs' },
  tadpole: { label: 'tadpole', many: 'tadpoles' },
} as const;

export const HABITAT_GROUPS = {
  wooded: { label: 'Forest & Woodland' },
  aquatic: { label: 'Wetland & Water' },
  open: { label: 'Open Land' },
  scrub: { label: 'Scrub & Rocky' },
  coastal: { label: 'Coast & Ocean' },
  urban: { label: 'Garden & Urban' },
} as const;

interface HabitatWord {
  label: string;
  group: keyof typeof HABITAT_GROUPS;
  /** The game lands it counts as */
  lands: Land[];
  /** Only exists where two kinds of land meet, so it could not be a piece of land by itself */
  edge?: true;
  /** Words it replaces. Old links still work, and the validator suggests the right word */
  formerly?: string[];
}

/** Land you could point to on a map. A log, a flower or leaf litter is not a habitat here. */
export const HABITATS = {
  forest: { label: 'Forest', group: 'wooded', lands: ['woods'], formerly: ['forest_floor', 'forest_understory', 'forest_stream'] },
  deciduous_forest: { label: 'Deciduous forest', group: 'wooded', lands: ['woods'], formerly: ['oak_forest'] },
  mixed_forest: { label: 'Mixed forest', group: 'wooded', lands: ['woods'] },
  coniferous_forest: { label: 'Conifer forest', group: 'wooded', lands: ['woods'] },
  pine_savanna: { label: 'Pine savanna', group: 'wooded', lands: ['woods'], formerly: ['longleaf_pine', 'flatwoods', 'pine_forest'] },
  woodland: { label: 'Woodland', group: 'wooded', lands: ['woods'], formerly: ['open_woodland'] },
  forest_edge: { label: 'Forest edge', group: 'wooded', lands: ['woods'], edge: true, formerly: ['woodland_edge'] },

  wetland: { label: 'Wetland', group: 'aquatic', lands: ['creek', 'marsh'], formerly: ['wetland_edge', 'seepage'] },
  marsh: { label: 'Marsh', group: 'aquatic', lands: ['creek', 'marsh'], formerly: ['freshwater_marsh'] },
  swamp: { label: 'Swamp', group: 'aquatic', lands: ['creek', 'marsh'] },
  bog: { label: 'Bog', group: 'aquatic', lands: ['creek', 'marsh'] },
  vernal_pool: { label: 'Vernal pool', group: 'aquatic', lands: ['creek', 'marsh'] },
  pond: { label: 'Pond', group: 'aquatic', lands: ['creek', 'marsh'], formerly: ['beaver_pond', 'spring_fed_pond', 'shallow_water', 'water'] },
  lake: { label: 'Lake', group: 'aquatic', lands: ['creek', 'marsh'] },
  stream: { label: 'Stream', group: 'aquatic', lands: ['creek'], formerly: ['cold_water_creek', 'spring'] },
  river: { label: 'River', group: 'aquatic', lands: ['creek'] },
  streamside: { label: 'Streamside', group: 'aquatic', lands: ['creek'], edge: true, formerly: ['riparian', 'stream_edge', 'floodplain'] },

  meadow: { label: 'Meadow', group: 'open', lands: ['meadow'], formerly: ['dry_meadow'] },
  wet_meadow: { label: 'Wet meadow', group: 'open', lands: ['meadow', 'creek', 'marsh'], formerly: ['meadow_wet'] },
  grassland: { label: 'Grassland', group: 'open', lands: ['meadow'], formerly: ['prairie'] },
  field: { label: 'Field', group: 'open', lands: ['meadow'], formerly: ['field_edge', 'open_field', 'open_areas'] },
  farmland: { label: 'Farmland', group: 'open', lands: ['meadow'], formerly: ['agricultural', 'cultivated', 'cultivated_field'] },

  shrubland: { label: 'Shrubland', group: 'scrub', lands: ['meadow'], formerly: ['scrubland', 'scrub', 'open_shrubland', 'hedgerow', 'sand_ridge'] },
  rocky_slope: { label: 'Rocky slope', group: 'scrub', lands: ['woods'], formerly: ['ravine', 'north_facing_slope', 'rocky_outcrop', 'rocky_areas', 'boulder_field', 'talus'] },
  cave: { label: 'Cave', group: 'scrub', lands: [] },

  beach: { label: 'Beach', group: 'coastal', lands: [], formerly: ['sandy_shore', 'sand_bar', 'coastal'] },
  dune: { label: 'Dune', group: 'coastal', lands: [] },
  salt_marsh: { label: 'Salt marsh', group: 'coastal', lands: ['creek', 'marsh'] },
  estuary: { label: 'Estuary', group: 'coastal', lands: ['creek', 'marsh'] },
  rocky_shore: { label: 'Rocky shore', group: 'coastal', lands: [] },
  ocean: { label: 'Ocean', group: 'coastal', lands: [] },

  garden: { label: 'Garden', group: 'urban', lands: ['meadow'], formerly: ['lawn'] },
  town: { label: 'Town & park', group: 'urban', lands: ['meadow'], formerly: ['suburban', 'park', 'urban'] },
  roadside: { label: 'Roadside & disturbed ground', group: 'urban', lands: ['meadow'], formerly: ['disturbed_site', 'disturbed'] },
} as const satisfies Record<string, HabitatWord>;

export const SEASONS = {
  spring: { label: 'Spring', formerly: ['late_spring'] },
  summer: { label: 'Summer', formerly: ['early_summer', 'late_summer'] },
  fall: { label: 'Fall', formerly: ['autumn', 'fall_migrant'] },
  winter: { label: 'Winter' },
  year_round: { label: 'Year-round' },
} as const satisfies Record<string, { label: string; formerly?: string[] }>;

export const DIETS = {
  herbivore: { label: 'Herbivore' },
  carnivore: { label: 'Carnivore', formerly: ['predator', 'mammal_eater', 'reptile_predator', 'vertebrate_predator'] },
  omnivore: { label: 'Omnivore' },
  insectivore: { label: 'Insectivore', formerly: ['insect_eater', 'ant_prey'] },
  invertivore: { label: 'Invertivore', formerly: ['invertebrate_eater'] },
  piscivore: { label: 'Fish eater', formerly: ['fish_eater', 'small_fish'] },
  granivore: { label: 'Seed eater', formerly: ['seed_eater'] },
  frugivore: { label: 'Fruit eater', formerly: ['fruit_eater'] },
  nectarivore: { label: 'Nectar feeder', formerly: ['nectar_feeder', 'nectivore', 'nectar', 'plant_nectar'] },
  pollen_eater: { label: 'Pollen eater' },
  sap_feeder: { label: 'Sap feeder', formerly: ['plant_sap_feeder', 'phloem_feeder'] },
  wood_eater: { label: 'Wood eater' },
  detritivore: { label: 'Eats dead matter', formerly: ['decomposer', 'dung_feeder'] },
  scavenger: { label: 'Scavenger', formerly: ['carrion'] },
  parasite: { label: 'Parasite', formerly: ['parasitic', 'parasitoid', 'cleptoparasitic'] },
} as const satisfies Record<string, { label: string; formerly?: string[] }>;

export const ROLES = ['producer', 'herbivore', 'carnivore', 'omnivore', 'decomposer', 'parasite'] as const;

/** Kinds of living thing. The groups are the ones an ID starts with. */
export const FORM_GROUPS = {
  bird: { label: 'Bird' },
  mammal: { label: 'Mammal' },
  plant: { label: 'Plant' },
  insect: { label: 'Insect' },
  invertebrate: { label: 'Other invertebrate' },
  amphibian: { label: 'Amphibian' },
  reptile: { label: 'Reptile' },
  fish: { label: 'Fish' },
  fungus: { label: 'Fungus' },
} as const;
export type FormGroup = keyof typeof FORM_GROUPS;

/** Narrower kinds. A species that fits none of them uses its group as its form. */
export const FORMS = {
  woodpecker: { label: 'Woodpecker', group: 'bird' },
  raptor: { label: 'Raptor', group: 'bird', formerly: ['eagle', 'falcon', 'kite', 'accipiter'] },
  owl: { label: 'Owl', group: 'bird' },
  vulture: { label: 'Vulture', group: 'bird' },
  duck: { label: 'Duck', group: 'bird' },
  wading_bird: { label: 'Wading Bird', group: 'bird' },
  shorebird: { label: 'Shorebird', group: 'bird', formerly: ['plover'] },
  galliforme: { label: 'Game bird', group: 'bird', formerly: ['quail'] },
  songbird: { label: 'Songbird', group: 'bird', formerly: ['sparrow', 'towhee', 'wren', 'vireo', 'nuthatch'] },
  warbler: { label: 'Warbler', group: 'bird' },
  hummingbird: { label: 'Hummingbird', group: 'bird' },
  corvid: { label: 'Crow or jay', group: 'bird' },
  dove: { label: 'Dove', group: 'bird' },
  kingfisher: { label: 'Kingfisher', group: 'bird' },
  nightjar: { label: 'Nightjar', group: 'bird' },

  bat: { label: 'Bat', group: 'mammal' },
  rodent: { label: 'Rodent', group: 'mammal', formerly: ['mouse'] },
  rabbit: { label: 'Rabbit', group: 'mammal' },
  shrew: { label: 'Shrew', group: 'mammal' },
  canid: { label: 'Fox or wolf', group: 'mammal' },
  felid: { label: 'Wild cat', group: 'mammal' },
  mustelid: { label: 'Weasel family', group: 'mammal' },

  tree: { label: 'Tree', group: 'plant' },
  shrub: { label: 'Shrub', group: 'plant' },
  vine: { label: 'Vine', group: 'plant' },
  wildflower: { label: 'Wildflower', group: 'plant' },
  grass: { label: 'Grass', group: 'plant' },
  algae: { label: 'Algae', group: 'plant' },

  butterfly: { label: 'Butterfly', group: 'insect' },
  moth: { label: 'Moth', group: 'insect' },
  bee: { label: 'Bee', group: 'insect' },
  ant: { label: 'Ant', group: 'insect' },
  beetle: { label: 'Beetle', group: 'insect' },
  bug: { label: 'Bug', group: 'insect', formerly: ['insect_group'] },
  dragonfly: { label: 'Dragonfly', group: 'insect' },
  grasshopper: { label: 'Grasshopper', group: 'insect' },

  spider: { label: 'Spider', group: 'invertebrate' },
  crustacean: { label: 'Crustacean', group: 'invertebrate' },
  mollusk: { label: 'Mollusk', group: 'invertebrate' },

  frog: { label: 'Frog', group: 'amphibian', formerly: ['treefrog'] },
  toad: { label: 'Toad', group: 'amphibian' },
  salamander: { label: 'Salamander', group: 'amphibian', formerly: ['newt'] },

  turtle: { label: 'Turtle', group: 'reptile', formerly: ['tortoise'] },
  snake: { label: 'Snake', group: 'reptile' },
  lizard: { label: 'Lizard', group: 'reptile', formerly: ['skink', 'anole', 'glass_lizard'] },
} as const satisfies Record<string, { label: string; group: FormGroup; formerly?: string[] }>;

/** Keystone types and what they fall under. The app explains each one. */
export const KEYSTONE_TYPES = {
  predator: {},
  apex_predator: { under: 'predator' },
  insectivore: { under: 'predator' },
  ecosystem_engineer: {},
  cavity_creator: { under: 'ecosystem_engineer' },
  habitat_modifier: { under: 'ecosystem_engineer' },
  foundation_species: {},
  mutualist: {},
  pollinator: { under: 'mutualist' },
  seed_disperser: { under: 'mutualist' },
  trophic_anchor: {},
  host_plant: { under: 'trophic_anchor' },
  mast_producer: { under: 'trophic_anchor' },
  forage_species: { under: 'trophic_anchor' },
} as const satisfies Record<string, { under?: string }>;

/**
 * How it lives. Shown as tags, by the word itself. Leave out what another field says: what it eats (diet), when
 * it is here (season), whether it is invasive (status), or whom it needs (interactions).
 */
export const BEHAVIORS = [
  // When it is active, and through the year
  'nocturnal', 'diurnal', 'crepuscular', 'migratory', 'hibernator',
  // With others
  'solitary', 'territorial', 'social', 'colonial', 'vocal',
  // Home
  'ground_nester', 'cavity_nester', 'cavity_excavator', 'nest_weaver', 'burrower', 'web_builder',
  // Where it moves
  'aquatic', 'semi_aquatic', 'arboreal', 'soaring',
  // How it finds food
  'ground_forager', 'bark_forager', 'gleaner', 'hoverer', 'aerial_hunter', 'perch_hunter', 'ambush_hunter', 'active_hunter',
  'grazer', 'browser', 'food_cacher', 'filter_feeder', 'wood_borer', 'host_specific',
  // Defence
  'camouflaged', 'warning_colors', 'venomous', 'toxic', 'basking',
  // For other species
  'pollinator', 'seed_disperser',
  // Plants
  'evergreen', 'deciduous', 'spring_bloomer', 'summer_bloomer', 'fall_bloomer', 'spring_ephemeral', 'nectar_source',
  'fruit_producer', 'seed_producer', 'mast_producer', 'wind_dispersed', 'animal_dispersed', 'fast_growing', 'pioneer',
  'thicket_forming', 'spreads_by_roots', 'climber', 'fall_color', 'aromatic', 'soil_stabilizer', 'nitrogen_fixer',
  'shade_tolerant', 'drought_tolerant', 'salt_tolerant', 'fire_adapted', 'mycorrhizal',
] as const;

export type Part = keyof typeof ANIMAL_PARTS | keyof typeof PLANT_PARTS;
export type EarlyStage = keyof typeof EARLY_STAGES;
export type Region = keyof typeof REGIONS;
export type Habitat = keyof typeof HABITATS;
export type HabitatGroup = keyof typeof HABITAT_GROUPS;
export type Season = keyof typeof SEASONS;
export type Diet = keyof typeof DIETS;
export type Form = keyof typeof FORMS | FormGroup;
export type KeystoneType = keyof typeof KEYSTONE_TYPES;
export type Behavior = (typeof BEHAVIORS)[number];
export type SetbackId = (typeof SETBACK_IDS)[number];

export const keysOf = <K extends string>(words: Record<K, unknown>) => Object.keys(words) as [K, ...K[]];

/** Old word → the one to use now */
export function replacements(words: Record<string, { label: string; formerly?: readonly string[] }>): Map<string, string> {
  return new Map(Object.entries(words).flatMap(([word, { formerly = [] }]) => formerly.map(old => [old, word] as const)));
}

/** Birds, bats and strong-flying insects get to places nearby by themselves. Turkeys and pheasants mostly walk */
export const FLYING_FORMS: ReadonlySet<string> = new Set([
  ...Object.entries(FORMS).filter(([id, f]) => f.group === 'bird' && id !== 'galliforme').map(([id]) => id),
  'bat', 'butterfly', 'moth', 'bee', 'dragonfly',
]);
