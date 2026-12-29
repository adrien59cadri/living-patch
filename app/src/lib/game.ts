import { initialStore, profiles, waterStep, skyAt, prepareDam, work, type Store } from './waterBudget';
import { weather } from './pondWeather';
import { afterCare, holdsWeeds, payment, PAYMENT, PAYMENTS, WEED_INTERVAL, type Retreat } from './stepBack';
import { plainSeed, pondTurn, workOn, workPrices } from './pondWeather';
import type { Dam } from './pondWeather';
import { STARTING_HERD, MOST_DEER, BITE, CULL_SIZE, appetiteOf, biteOf, eatenNext, growHerd, isWalled } from './herd';
export { STARTING_HERD, MOST_DEER, HERD_EATS, HERD_BREEDS_AT, DAILY_HERD_BREEDS_AT, BITE, CULL_SIZE,
  HUNT_KEEPS, breedsAt, capacityOf, biteOf, isWalled, appetiteOf, eatenNext } from './herd';
import { seededRandom } from './random';
import { INTERACTION_VERBS, wordsOf } from '../../../pack-tools/lib/interactions';
import type { LinkWords } from '../../../pack-tools/lib/interactions';
import type { InteractionVerb } from '../../../pack-tools/lib/interactions';
import type { Deck, Species, Start, Symbiosis } from '../types';
import { FUNGI_FORMS, PLANT_FORMS } from './designTokens';
import { getCommonName } from './labels';
import { HANDS_OFF, HANDS_OFF_BEFORE, chaptersOf, goalsNow } from './chapters';
import type { Chapter } from './chapters';
import { isEvent, playEvent } from './events';
import type { EventId } from '../../../pack-tools/lib/campaign-events';
import { belongsIn, settingById } from './settings';
import type { Setting } from './settings';
import { FLYING_FORMS } from '../../../pack-tools/lib/vocabulary';
import type { Way } from '../../../pack-tools/lib/vocabulary';
import { EMPTY_BREAK, MENDED_BREAK, SETBACKS, WATERED_DROUGHT } from './setbacks';
import type { Setback, SetbackId } from './setbacks';
import type { Fit } from './water';
import { CROWNS_CLOSE_AFTER, DAPPLED, DEEP_SHADE, GAPS, GIRDLED_FALLS_AFTER, LIGHT, TREES_CUT, isFloorPlant, isShadePlant, lightFit, wantsMoreLight } from './light';
import { LEVELS, dealOf, levelOf, troubleAt } from './level';
import type { Level } from './level';
import { SLOW_DEER, grownOf, growsFor, hasTimeToAdd, isSlowSeed } from './slow';
import { CLOSES_EVERY, DAILY_CLOSES_EVERY, GROWTH, OPEN, THICKET, VOLES_HOLD, YOUNG_WOODS, atHomeInField, growthFit, isOpenLife, isWoody } from './growth';
import { MARSH, MEADOW, POND, WATER, WET_HABITATS, afterBreak, atHomeAt, fitAt } from './water';
import { WISH_KINDS, isInGroup, wishProgress, wishText } from './wishes';
import type { GroupId, Wish, WishKind } from './wishes';

/**
 * Build a Patch: each turn, spend effort on species and on looking after the land, then end the turn and
 * the deer and the invaders have theirs, and every species breeds. An animal stays only while something it needs is in the patch. Everything here is worked out from the dataset. The rules and the
 * reasons for them are in docs/game-design.md: keep it in step with this file.
 *
 * The numbers were tuned by simulation: someone who only adds species does much worse than someone
 * who also looks after the land.
 */

export const TURNS = 16;
export const ROW_SIZE = 5;
/** In a long game: turns from one invader to the next, and from one setback to the next */
export const LONG_INVADER_EVERY = LEVELS.usual.invaderEvery;
export const LONG_SETBACK_EVERY = 12;
/** Effort for a wish that came true in a long game, which brings the next one */
export const LONG_WISH_EFFORT = 5;
/** The first and last turn after which each invader can come, and the setback */
export const INVADERS_ARRIVE = [[2, 4], [7, 9]] as const;
export const SETBACK_STRIKES = [11, 13] as const;

/** How many there are when a plant or an animal is added, and in the starting stands */
export const NEW_PLANTS = 4;
export const NEW_ANIMALS = 2;
export const STARTING_STAND = 8;
/** Where animals are here from the start, each kind has this many */
export const STARTING_ANIMALS = 4;
/** In shady woods, at least this many plants that grow in deep shade are dealt. Half as many in a daily game */
const SHADE_PLANTS = 16;
/** The most of one species the patch has room for, and of a plant that belongs in another kind of land */
export const ROOM = 12;
export const ROOM_AWAY = 6;
/** An animal needs this many of its food to support each one of its own */
export const FOOD_EACH = 2;
/** An animal with this many is thriving. More than one full plant can feed, so it takes a varied diet */
export const THRIVING_AT = 7;
export const THRIVING_BONUS = 2;
/** An invasive plant spreads one step a turn, up to this many. It smothers one plant a turn for each step */
export const MOST_COVER = 3;
/** How many a pest takes from each plant it lives on, for every step it has spread */
export const PEST_BITE = 3;
/** Animals here that eat a pest: one keeps it from spreading, and this many drive it out */
export const DRIVES_PEST_OUT = 2;
/** Points lost for each step an invader has spread */
export const COVER_POINTS = 2;

/** What looking after the land costs, in effort */
export const SWAP_COST = 1;
export const FENCE_COST = 1;
export const CULL_COST = 3;
export const PROTECT_COST = 3;
/** This many kinds of bank-holding trees and shrubs make a living bank, which stops any flood */
export const LIVING_BANK = 3;
/** This many kinds of hedge trees and shrubs join up the hedges, which stops any muddy runoff */
export const HEDGE_KINDS = 7;
/** A wall of piled brush keeps deer off every plant for this many turns, then rots */
export const WALL_COST = 4;
export const WALL_TURNS = 4;
/** A yearly hunt is arranged once. Each turn it takes up to CULL_SIZE deer, until this many are left */
export const HUNT_COST = 7;
/** The first group of volunteers, and how much more each next one takes to organise */
export const VOLUNTEER_COST = 6;
export const VOLUNTEER_COST_RISES = 3;
export const MOST_VOLUNTEERS = 3;
export const pullCost = (cover: number) => 1 + cover;

const STARTING_PLANTS = 4;
export const DECK_SIZE = 48;
export const LONG_DECK_SIZE = 90;
/** Behind a dam a long game holds places for plants of deep water, which are few (rules 10). Not more, as
 *  each takes a card from something else */
export const POND_PLANTS = 14;
const MIN_PLANTS = 20;
/** Plants that only come with the third chapter, on top of the cards (rules 14) */
const LATER_PLANTS = 10;
/** Since rules 15 a field is dealt at least this many kinds of grass and wildflowers, or trees and animals fill the cards */
const FIELD_PLANTS = 10;
/** And no more than this many trees and shrubs are on offer at once, while there is something else */
const MOST_WOODY = 2;
/** How much less often food from another kind of land is dealt */
const AWAY_ODDS = 3;
/** Playable cards the row should offer whenever the deck still has them */
export const MIN_CHOICES = 3;
/** Rules of a new long game. Since 2, a card moves on after a turn in which none was added.
 *  Since 3, a long game has chapters: an ending, and a pond to dig after it.
 *  Since 4, holes to nest in are few, and the player can put up boxes.
 *  Since 5, beavers and the player can dam the creek.
 *  Since 6, links without a source are gone. Older games keep the links they began with (`old_links` in a deck)
 *  Since 7, chapters have goals, and hold back species and actions. See chapters.ts.
 *  Where animals come by themselves, one that can't come makes way for one that can.
 *  Since 8, there are four chapters, also where animals come by themselves.
 *  Since 10, decks may hold species added since (`added` in a deck), and behind a dam a long game holds
 *  places for plants of deep water (`POND_PLANTS`).
 *  Since 11, some life comes to a pond by itself, and takes no card (`board.comers`).
 *  Since 12, the answer to a problem is among the next cards (`answersFor`).
 *  Since 13, a dry year can come (`long_setbacks` in a deck)
 *  Since 14, meadow voles eat grass and wildflowers (`old_links` in a deck), and a change of the land never turns an animal into a card where animals come by themselves.
 *  Plants of damp ground are at home on the edge of a pond, some plants wait for later chapters, and the last chapter is shorter.
 *  Since 15, an animal without its usual food or home can come, but is at risk (`board.soft`)
 *  Since 16, Tinicum Marsh has midges and algae, so that fish find food there (`added` in the deck)
 *  Since 17, there are more hawks, owls and snakes, and raccoons and others raid the nests of all turtles
 *  Since 18, three more birds eat the emerald ash borer, and birds only slow it in long games (`only_slowed` on the taxon).
 *  Since 19, chapter 2 by the creek, in the woods and in the meadow is about their own troubles, not about water.
 *  Since 20, deer breed slower in games at the slower pace, to keep step with them (`SLOW_DEER`)
 *  Since 21, a long game with cards stands alone: it neither helps other patches nor gets help. Only Let them come is played on the map (`standsAlone`)
 *  Since 22, every level of difficulty deals the same cards, land, invaders and wishes for the same letters of a seed (`dealOf`), and Hard can be won (`troubleAt`)
 *  Since 23, every long patch has a weather-driven water budget. Earlier saves keep their original pond and soil rules. */
export const LONG_RULES = 23;
/** The most there can be of an animal at risk */
export const AT_RISK_ROOM = 4;
/** An animal that is not closely tied to what it eats here needs this many kinds of food */
export const VARIED_DIET = 2;
/** Since rules 9 a long game offers the natural way first, and what is bought lasts for good */
export const isLasting = (board: Board) => (board.rules ?? 1) >= 9;
/** What holding off a setback for good costs */
export const LASTING_COST = 8;
/** With this many kinds of plants, a disease takes only half of the plant it strikes */
export const MIX_KINDS = 20;
export const plantKinds = (board: Board, patch: string[]) => patch.filter(id => isPlant(board.speciesById.get(id)!)).length;
export const isMixed = (board: Board, patch: string[]) => isLasting(board) && plantKinds(board, patch) >= MIX_KINDS;
/** True when something here eats fawns, which slows the herd */
export const hasFawnHunter = (board: Board, patch: string[]) => isLasting(board) && patch.some(id => board.speciesById.get(id)!.hunts_fawns);
/** How many beavers it takes to look after a dam that is already there */
export const damKeepers = (board: Board) => (isLasting(board) ? 1 : BEAVERS_DAM);
/** This many beavers build a dam by themselves. While any live here, they keep it up */
export const BEAVERS_DAM = 4;
/** The player's own dam: what it costs to build and to mend, how long it holds, and from when it can be mended */
export const DAM_COST = 15;
export const MEND_COST = 6;
export const DAM_HOLDS = 12;
export const MEND_WITHIN = 6;
/** Where the game starts behind a dam, enough beavers raise the water a step after every so many turns. The player can too, or let it out */
export const BEAVERS_RAISE_EVERY = 3;
export const RAISE_COST = 10;
export const DRAIN_COST = 3;
/** Mowing a third of the field, all of it, or a third each year for good */
export const MOW_PART_COST = 4;
export const MOW_COST = 5;
export const MOW_PLAN_COST = 20;
/** Letting light into a wood: a tree killed standing, one cut down, and one taken out whenever a gap closes */
export const GIRDLE_COST = 3;
export const FELL_COST = 5;
export const GAP_PLAN_COST = 20;
/** How many turns a dry year lasts. The water falls a step after every so many of them, unless enough beavers hold it.
 *  When it is over, the rain brings a step back sooner, so the pond is full again before the next setback */
export const DRY_LASTS = 6;
export const DRY_FALLS_EVERY = 3;
export const DRY_REFILLS_EVERY = 2;
/** On ground that is too wet, or too dry, there is room for this many */
export const ROOM_TOO_WET = 6;
/** Natural holes are enough for this many of each species that nests in them. With boxes, only food limits it */
export const HOLES_HOLD = 6;
export const BOX_COST = 4;
/** The first chapter ends with this share of the land's species in the patch, and this many turns without a loss */
export const STANDS_WITH = 0.8;
export const STANDS_AFTER = 5;
/** Digging a pond, from the second chapter on */
export const POND_COST = 40;
/** Where a pond is what a chapter is about */
export const CHAPTER_POND_COST = 25;
/** Teaching volunteers to pull out invasive plants by themselves, one a turn */
export const CREW_COST = 20;
/** Asking for another wish, in a long game */
export const NEW_WISH_COST = 2;
/** From the third chapter on: a fence around the whole patch, for good, and a nursery that raises plants */
export const DEER_FENCE_COST = 25;
export const NURSERY_COST = 15;
/** The nursery adds this many a turn to the plant that has the fewest */
export const NURSERY_GROWS = 3;
/** Says to the nursery: whichever plant there is least of */
export const RAISE_SCARCEST = 'auto';
/** Effort in hand on the first turn, and gained with each turn after it */
export const STARTING_EFFORT = 5;
export const EFFORT_PER_TURN = 4;
/** Extra effort for each step above the plants */
export const COST_PER_STEP = 2;
const LEAST_ANIMAL_COST = 2;
/** Extra effort for a species that belongs in another kind of land */
export const AWAY_COST = { plant: 1, animal: 3 };
const THREATENED = new Set(['VU', 'EN', 'CR']);
export const THREATENED_BONUS = 2;
export const HELD_BONUS = 10;
export const WISH_BONUS = 10;
/** An invasive plant that was pulled out is back after this many turns, unless enough natives were planted since */
export const REGROWS_AFTER = 4;
/** A species with this many links in the patch is one of its pillars. A keystone species needs fewer */
export const PILLAR_LINKS = 5;
export const KEYSTONE_LINKS = 3;
export const PILLAR_BONUS = 3;
/** Points for a plant, a plant eater, a hunter, and a hunter of hunters */
export const STEP_POINTS = [0, 2, 5, 9];
/** Share of the best score found that earns one, two and three stars */
const STAR_SHARES = [0.25, 0.55, 0.85];

/** The most little-known species in a deck, and among the first cards */
export const MOST_DISCOVERIES = 5;
/** An animal that eats the pest of the day is among this many first cards */
const EATER_WITHIN = 12;
/** How much more often familiar food is dealt than food most people could only recognise */
const UNFAMILIAR_ODDS = 3;

/** Each animal takes one of what it eats most of here, for every so many of its own, and leaves this many */
export const EATERS_PER_MEAL = 3;
export const SPARED = 3;
/** With this many, and nothing here that hunts it, an animal strips plants: this many a turn, down to the last */
export const RUNAWAY_AT = 6;
export const RUNAWAY_BITE = 4;

/** Where animals come by themselves: how many wait nearby, how many of them come in a turn at most */
export const NEARBY = 4;
/** Effort a turn there. Less, as only plants and care cost any */
export const WILD_EFFORT_PER_TURN = 2;
export const COME_AT_ONCE = 2;
/** What came by itself and was lost can come again on every so many turns */
const COMES_AGAIN_EVERY = 5;
/** Of all it can eat, there have to be this many. More for an animal that belongs in another kind of land */
export const COMES_AT = 4;
export const COMES_AT_AWAY = 6;
/** At least this many of those nearby could come with what is on offer now */
const WITHIN_REACH = 2;

/** Ways of eating that leave fewer behind. Taking seeds, fruit, nectar or pollen does a plant no harm */
const WEARING_VERBS = new Set<InteractionVerb>(['eats', 'eats_plant', 'drinks_sap', 'raises_young_on']);

const FOOD_VERBS = new Set<InteractionVerb>([
  'eats', 'eats_plant', 'eats_seeds', 'eats_fruit', 'sips_nectar', 'drinks_sap', 'raises_young_on',
  'pollinates', 'parasitizes', 'decomposes',
]);

/** Met when any one provider is in the patch. */
export interface Need {
  kind: 'food' | 'critical';
  /** Reads as "<species> <phrase> <provider>" */
  phrase: string;
  providers: string[];
  /** A home that another species makes, which a nest box can stand in for */
  isHome?: boolean;
}

/** What an animal usually has. Without it, it can come but is at risk. Met when any one provider is in the patch */
export interface SoftNeed {
  /**
   * Food that is enough alone, or its usual nest site or shelter. Such food is not always its main one: `important`
   * in the data may be about what is eaten. So a second kind of any food will do too, and no text calls it the main food
   */
  kind: 'food' | 'home';
  providers: string[];
}

export interface Link {
  from: string;
  to: string;
  words: LinkWords;
}

/** Everything about one puzzle that does not change during play. */
export interface Board {
  seed: string;
  /** The kind of land the patch is on */
  setting: Setting;
  speciesById: Map<string, Species>;
  needs: Map<string, Need[]>;
  /** Left out in games without soft needs: daily patches, and long games from before rules 15 */
  soft?: Map<string, SoftNeed[]>;
  /** What each animal eats up: plants by their leaves or sap, and prey */
  eats: Map<string, string[]>;
  /** The other way round: what hunts each animal */
  hunters: Map<string, string[]>;
  /** One link per pair of species */
  links: Link[];
  start: string[];
  deck: string[];
  /** Invasive plants and pests, in the order they come, and the turn after which each does */
  invaders: Invader[];
  setback: Setback;
  /** The setback comes after this many turns */
  setbackStrikes: number;
  grazer: string | undefined;
  grazing?: Deck['grazing'];
  /** Deer at the start */
  herd: number;
  /** Plants deer eat, and whether deer damage them badly enough to pick them first */
  browsed: Map<string, boolean>;
  /** Left out of the guided game */
  wish: Wish | null;
  /** A game without an end: invaders and setbacks keep coming, and one wish follows another */
  isLong?: boolean;
  /** A daily patch: deer breed slower and a field closes in slower, so it can be played casually */
  isCalm?: boolean;
  /** How hard it is, when that is not the usual */
  level?: Level;
  /** How many times as many births it takes for one more deer: 2 is half as fast. Left out when it is the usual */
  deerBreedAt?: number;
  /** Which rules a long game started with. A saved game is played again from its moves, so it keeps them */
  rules?: number;
  /** The species it takes to end the first chapter. Left out in long games from before there were chapters */
  standsAt?: number;
  /** Goals to meet, and what each chapter opens up. Left out in long games from before rules 7 */
  chapters?: Chapter[];
  /** Only with chapters: what counts as water life, and as a hunter from the top of the food chain */
  waterLife?: string[];
  topHunters?: string[];
  /** The species that nest in holes and take boxes. Left out where the game has no boxes */
  takesBox?: string[];
  /** Set where the game starts behind an old dam: how much water there is. See water.ts */
  startWater?: number;
  weatherTrial?: boolean;
  valleyTrial?: boolean;
  /** Set in shady woods: how much light there is at first. See light.ts */
  startLight?: number;
  /** Invasive plants that are here from the start, and how far each has spread */
  startCover?: Record<string, number>;
  /** Set on an old field: how far shrubs and trees have come in. See growth.ts */
  startWoody?: number;
  /** Life of wet ground that is dealt only once the creek is dammed. Left out where no dam can be built */
  wetLife?: string[];
  /** Pond life that is dealt only once there is a pond */
  pondLife?: string[];
  /** What comes over from the neighbors by itself, one a turn, once it can live here. Never a card */
  comers?: string[];
  neighbors?: Neighbor[];
  /** Another patch of the player that this one began with help from, and the plants that grew from its seed */
  help?: Help;
  seeds?: string[];
  /** Plants that come from the nursery of another patch, once added: free, and many at once */
  stock?: string[];
  /** The places a blocked stream can be opened to from here */
  opens?: Deck['opens'];
  /** The roads a wildlife corridor can cross from here. Only in long games */
  roads?: Deck['roads'];
  /** A single patch, apart from the map: it can do nothing for other places. See docs/game-modes.md */
  standsAlone?: boolean;
  /** Being tried out: few cards a turn, and plants take time to grow. See slow.ts */
  isSlow?: boolean;
  /** The player only plants. Animals come by themselves when the patch suits them */
  animalsCome?: boolean;
  /** The setbacks of a long game, in turn */
  setbacks?: Setback[];
  /** Room for fewer than usual of a species. Only the guided game uses it */
  room?: Record<string, number>;
}

export interface Invader {
  species: Species;
  /** The plants it kills */
  targets: string[];
  arrives: number;
  /** In a long game it comes again after this many turns */
  every?: number;
  /** Set for an insect that kills trees. It can't be pulled out: only what eats it keeps it down */
  pest?: { eatenBy: string[]; onlySlowed?: boolean };
}

export interface GameState {
  /** Turns already played */
  turn: number;
  /** What there is to spend on new species */
  effort: number;
  patch: string[];
  row: string[];
  deck: string[];
  /** How many of each species in the patch. See countOf */
  count: Record<string, number>;
  /** How many deer there are */
  herd: number;
  /** Births that don't add up to a whole deer yet */
  herdBirths: number;
  /** The most there have been */
  mostDeer: number;
  /** How often the player reduced the herd */
  culls: number;
  /** How far each invader has spread, by its ID. Those that are not here are left out */
  cover: Record<string, number>;
  /** Invasive plants that were pulled out and may come back: when, and how many plants went in since */
  regrowing: Record<string, { back: number; planted: number }>;
  /** Plants the deer can't reach */
  fenced: string[];
  /** The turn at which the brush wall has rotted. 0 when there never was one */
  wallUntil: number;
  /** True once a yearly hunt is arranged */
  isHunted: boolean;
  /** Each adds 1 effort a turn */
  volunteers: number;
  /** Only where the game starts behind a dam: from 0, a meadow, to 3, a pond */
  water?: number;
  dam?: Dam;
  store?: Store;
  /** Only on an old field: how far shrubs and trees have closed in, from 0, open, to 3, young woods */
  woody?: number;
  /** Only in shady woods: how much light reaches the floor. See light.ts */
  light?: number;
  /** The turn light was last let in */
  opened?: number;
  /** The turn a tree that was killed standing lets light in */
  opensAt?: number;
  /** Only at a slower pace: young plants, each with the turn at which it is grown */
  growing?: Record<string, number>;
  lost: Loss[];
  /** The player has paid to stop the setback */
  isProtected: boolean;
  /** The setback struck, nothing was done to stop it, and no animal left */
  held: boolean;
  /** The game is over and the wish came true */
  wished: boolean;
  /** Only in a long game: what is wished for now, and what has been achieved */
  long?: { wish: Wish; wishes: number; weathered: number; strikes: number; lastLoss: number; hasAdded?: boolean;
    /** Only at a slower pace: cards added this turn */
    added?: number;
    /** With goals: the chapter being played, the turn it began, and whether its goals are met and the player has not gone on yet */
    chapter?: number; began?: number; isDone?: boolean;
    /** The last turn that ended with an invader here */
    lastInvader?: number;
    /** Trained volunteers pull out invasive plants */
    hasCrew?: boolean;
    retreat?: Retreat;
    lastRaised?: string;
    hasDeerFence?: boolean;
    hasNursery?: boolean;
    /** The plant the player told the nursery to raise. Left out, it takes the scarcest */
    raises?: string;
    /** How things stood when this chapter began: setbacks withstood, and species in the patch */
    weatheredBefore?: number; speciesBefore?: number;
    /** The turn at the end of which the player had last done something */
    lastHelp?: number;
    /** Wishes the player asked to change */
    skipped?: number;
    /** The turn at which the first chapter ended, and whether the player went on after it */
    stood?: number; wentOn?: boolean;
    hasPond?: boolean;
    /** The turn at which the dam washes out, unless it is mended. Left out without a dam */
    /** Setbacks held off for good */
    protected?: SetbackId[];
    damUntil?: number;
    /** A dry year: the turn after which it is over, how much water there was before, and how many species were lost by then */
    dry?: { until: number; water: number; lost: number };
    /** Life of wet ground has been dealt */
    wetDealt?: boolean;
    /** A tree is taken out whenever a gap closes, for good */
    keepsGaps?: boolean;
    /** Turn of the last turn in deep shade */
    lastShade?: number;
    /** A third of the field is mown each year, for good */
    hasMowing?: boolean;
    /** The last turn that ended in a thicket or worse */
    lastThicket?: number;
    /** Plants whose seed was collected for another patch */
    seeds?: string[];
    /** The nursery also raises plants for the player's next patches */
    isShared?: boolean;
    /** The places a blocked stream was opened to from here */
    opened?: string[];
    /** The places a ladder was built to from here */
    ladders?: string[];
    /** The places a wildlife corridor was made to from here */
    joined?: string[];
    /** The species that have boxes. They stay up when the species is lost */
    boxes?: string[] };
  /** The events of the last move. What it did to the score is worked out in points.ts */
  news: string[];
}

// Kept apart so that the home page can use them without loading the game
export { dailySeed, seededRandom } from './random';

export type Move =
  // `open` names the place at the other end of a blocked stream, the others a species
  | { type: 'add' | 'pull' | 'fence' | 'box' | 'seed' | 'raise' | 'open' | 'ladder' | 'corridor' | 'event'; id: string }
  | { type: 'stepBack' | 'swap' | 'cull' | 'wall' | 'hunt' | 'volunteer' | 'protect' | 'dam' | 'drain' | 'build' | 'mend' | 'outlet' | 'close' | 'pond' | 'crew' | 'deer_fence' | 'nursery' | 'wish' | 'goOn' | 'end' | 'mow' | 'mow_part' | 'mow_plan' | 'girdle' | 'fell' | 'gap_plan' | 'share' };

export interface Loss {
  id: string;
  reason: string;
  /** For an animal that left: what it depended on, which went first */
  after?: string[];
}

export interface Score {
  total: number;
  species: number;
  /** Points for each species' step in its food chain */
  chain: number;
  links: number;
  /** Species that many others here are linked to */
  pillars: number;
  threatened: number;
  /** Animals with enough of their own to be thriving */
  thriving: number;
  held: boolean;
  wished: boolean;
  /** Steps that invaders have spread, each losing points */
  cover: number;
}

/** Days since 1970 for a daily seed, or null for a random one. */
function dayNumber(seed: string): number | null {
  const day = /^\d{4}-\d{2}-\d{2}/.exec(seed);
  const days = day ? Date.parse(day[0]) / 86_400_000 : NaN;
  return Number.isNaN(days) ? null : days;
}

function collectNeeds(id: string, symbiosis: Symbiosis[]): Need[] {
  const food = new Set<string>();
  const critical = new Map<InteractionVerb, Set<string>>();
  for (const sym of symbiosis) {
    if (sym.source !== id) continue;
    if (FOOD_VERBS.has(sym.verb)) sym.targets.forEach(t => food.add(t));
    if (sym.strength === 'critical' && INTERACTION_VERBS[sym.verb].dependency !== 'none') {
      const providers = critical.get(sym.verb) ?? new Set<string>();
      sym.targets.forEach(t => providers.add(t));
      critical.set(sym.verb, providers);
    }
  }
  if (food.size === 0) return [];
  return [
    { kind: 'food', phrase: 'finds food in', providers: [...food] },
    ...[...critical].map(([verb, providers]): Need => ({
      kind: 'critical', phrase: INTERACTION_VERBS[verb].label, providers: [...providers], ...(verb === 'uses_home_made_by' && { isHome: true }),
    })),
  ];
}

const HOME_VERBS = new Set<InteractionVerb>(['nests_in', 'uses_home_made_by', 'uses_habitat_made_by', 'shelters_in']);

/** Only what this game has: a need that nothing here could meet would put an animal at risk for good */
function collectSoft(id: string, symbiosis: Symbiosis[], isHere: (id: string) => boolean): SoftNeed[] {
  const own = symbiosis.filter(s => s.source === id);
  const providersOf = (links: Symbiosis[]) => [...new Set(links.filter(s => s.strength !== 'incidental').flatMap(s => s.targets))].filter(isHere);
  const homes = own.filter(s => HOME_VERBS.has(s.verb));
  return [
    { kind: 'food' as const, providers: providersOf(own.filter(s => FOOD_VERBS.has(s.verb))) },
    // A home it can't live without is a need of its own already
    { kind: 'home' as const, providers: homes.some(s => s.strength === 'critical') ? [] : providersOf(homes) },
  ].filter(n => n.providers.length > 0);
}

/** How much a wish asks for */
const WISHED_GROUP = 5;
const WISHED_HUNTERS = 4;
const WISHED_DEER = 3;
const WISHED_ANIMALS = 8;
/** A wished-for animal is among this many first cards, so there is time to prepare for it */
const WISH_WITHIN = 24;
/** Insects and spiders matter as much, but few people long for one */
const WORTH_WISHING_FOR = /^(bird|mammal|reptile|amphibian|fish)_/;

/** The wish for a patch. Kinds take turns; one that this deck is too thin for makes way for another. */
function wishFor(day: number | null, random: () => number, deck: string[], depth: Map<string, number>, atHome: (id: string) => boolean, hasGrazer: boolean): Wish | null {
  const first = day ?? Math.floor(random() * WISH_KINDS.length);
  const pick = <T,>(items: T[]): T | undefined => items[Math.floor(random() * items.length)];
  const make = (kind: WishKind): Wish | null => {
    switch (kind) {
      case 'bring': {
        const hunters = deck.slice(0, WISH_WITHIN).filter(id => depth.get(id)! >= 2 && WORTH_WISHING_FOR.test(id));
        const id = pick(hunters.filter(atHome)) ?? pick(hunters);
        return id ? { kind, id } : null;
      }
      case 'group': {
        const group = pick((['bird', 'mammal', 'insect'] as GroupId[]).filter(g => deck.filter(id => isInGroup(id, g)).length >= WISHED_GROUP + 2));
        return group ? { kind, group, count: WISHED_GROUP } : null;
      }
      case 'hunters': return deck.filter(id => depth.get(id)! >= 2).length >= WISHED_HUNTERS * 2 ? { kind, count: WISHED_HUNTERS } : null;
      case 'few_deer': return { kind, most: WISHED_DEER };
      case 'no_cull': return { kind, animals: WISHED_ANIMALS };
    }
  };
  // By twos, so that the stand-in is not what tomorrow brings
  for (let i = 0; i < WISH_KINDS.length; i++) {
    const kind = WISH_KINDS[(first + 2 * i) % WISH_KINDS.length];
    if (!hasGrazer && (kind === 'few_deer' || kind === 'no_cull')) continue;
    const wish = make(kind);
    if (wish) return wish;
  }
  return null;
}

/** What a deck decides about its games. Everything else is the same for all. */
export type Neighbor = NonNullable<Deck['neighbors']>[number];
export type DeckRules = Pick<Deck, 'region' | 'lands' | 'grazer' | 'grazing' | 'neighbors' | 'begins_with' | 'opens' | 'roads'> & { help?: Help; start?: Start };
/** What another patch of the player and the opened streams give a new game. Without a patch, `place` and `name` are empty. Kept with that game, so changing the other patch later can't change it */
export interface Help {
  /** The deck it was played with, and its name */
  place: string;
  name: string;
  /** What thrived there and can get here by itself */
  species: string[];
  /** The plants whose seed was collected there. They grow here from the start */
  seeds: string[];
  /** Plants its shared nursery raises */
  stock?: string[];
  /** Fish that a stream the player opened brings, or a ladder */
  brought?: string[];
}
/** How a species gets to a place nearby by itself, or null when we know of no way */
export const wayOf = (species: Species): Way | null => species.arrives?.by ?? (FLYING_FORMS.has(species.form) ? 'air' : null);
/** How many plants of a patch seed can be collected of, and what each costs. Taking little seed does not harm them */
export const MOST_SEEDS = 3;
export const SEED_COST = 8;
/** A nursery that already stands can raise plants for other patches too. How many of each go out at once */
export const SHARE_COST = 10;
export const STOCK_PLANTS = 7;
/** Takes a dam or a pipe out of the stream to another place, for all games to come */
export const OPEN_COST = 25;
/** Helps a few fish past what blocks a stream, for all games to come. It can still be taken out later, at the full price */
export const LADDER_COST = 10;
/** Plants a strip of trees and shrubs to another place, with a passage under the road, for all games to come */
export const CORRIDOR_COST = 25;

/** The full local web before habitat and random card selection. Shared with deck inspection. */
export function deckWeb(local: Species[], allSymbiosis: Symbiosis[], grazer?: string) {
  const byId = new Map(local.map(s => [s.id, s]));
  // A link to a group ("Milkweeds") is a link to each member.
  const symbiosis = allSymbiosis.map(sym => ({
    ...sym,
    targets: sym.targets
      .flatMap(t => (byId.has(t) ? [t] : local.filter(s => s.taxonomic_group === t).map(s => s.id)))
      .filter(t => t !== sym.source),
  }));

  // The deer are already here, as the herd
  const available = local.filter(s => !s.status && s.id !== grazer);
  const plants = new Set(available.filter(s => PLANT_FORMS.has(s.form)).map(s => s.id));
  const needs = new Map<string, Need[]>();
  for (const s of available) {
    if (PLANT_FORMS.has(s.form)) continue;
    const own = collectNeeds(s.id, symbiosis);
    if (own.length > 0) needs.set(s.id, own);
  }

  // How many steps above the plants each animal sits. Animals that can never be fed get no depth.
  const depth = new Map<string, number>([...plants].map(id => [id, 0]));
  for (let level = 1, grew = true; grew; level++) {
    grew = false;
    const ready = [...needs].filter(([id, own]) => !depth.has(id) && own.every(n => n.providers.some(p => depth.has(p))));
    for (const [id] of ready) {
      depth.set(id, level);
      grew = true;
    }
  }

  return { byId, symbiosis, available, plants, needs, depth };
}

/** Returns null when the enabled data is too small for a puzzle. */
export function buildBoard(allSpecies: Species[], allSymbiosis: Symbiosis[], rules: DeckRules, seed: string, isLong = false, version = LONG_RULES): Board | null {
  const level = troubleAt(levelOf(seed), version);
  // Since rules 20 the deer keep pace with a slower game
  const deerBreedAt = level.deerBreedAt * (isSlowSeed(seed) && version >= 20 ? SLOW_DEER : 1);
  const deckSize = isLong ? LONG_DECK_SIZE : DECK_SIZE;
  const mostDiscoveries = isLong ? 2 * MOST_DISCOVERIES : MOST_DISCOVERIES;
  const random = seededRandom(version >= 22 ? dealOf(seed) : seed);
  const { region, grazer, neighbors: nextDoor = [], help, opens, roads, start: situation } = rules;
  const lands = situation?.land ? rules.lands.filter(l => l.land === situation.land) : rules.lands;
  const begins = situation ?? rules.begins_with;
  const local = allSpecies
    .filter(s => (s.occurrences ?? []).some(o => o.region === region) || s.region === region)
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  const { byId, symbiosis, available, plants, needs, depth } = deckWeb(local, allSymbiosis, grazer);
  const isFamiliar = (id: string) => byId.get(id)?.familiarity === 'familiar';
  const isDiscovery = (id: string) => byId.get(id)?.familiarity === 'discovery';
  const damagedByDeer = (id: string) => !!grazer && !!byId.get(id)?.deer_damage;

  // A different invader each day, so the same one never comes two days running
  const invaders = local
    .filter(s => s.status === 'i')
    .map(s => ({
      species: s,
      targets: [...new Set(symbiosis.filter(x => x.verb === 'suppresses' && x.source === s.id).flatMap(x => x.targets))]
        .filter(t => byId.has(t) && PLANT_FORMS.has(byId.get(t)!.form) && !byId.get(t)!.status),
    }))
    .filter(i => i.targets.length > 0);
  const invadersByDay = invaders.filter(i => PLANT_FORMS.has(i.species.form));
  const firstInvader = dayNumber(seed) ?? Math.floor(random() * invadersByDay.length);
  // Half the list apart, so today's second is not tomorrow's first
  const coming: Omit<Invader, 'arrives'>[] = [...new Set([0, Math.floor(invadersByDay.length / 2)])]
    .flatMap(apart => invadersByDay[(firstInvader + apart) % invadersByDay.length] ?? []);
  const day = dayNumber(seed);
  const { land, setbacks: possible, long_setbacks: longOnly } = lands[(day ?? Math.floor(random() * lands.length)) % lands.length];
  const isBehindDam = land === 'beaver_pond';
  const isField = land === 'old_field';
  const isShady = land === 'shady_woods';
  const isHedged = land === 'hedgerows';
  const setting = settingById(land);
  // A long game behind a dam begins with what sets it apart
  const setback = situation?.setback ? SETBACKS[situation.setback] : isBehindDam && isLong ? SETBACKS.dam_break : isHedged && isLong ? SETBACKS.runoff : SETBACKS[possible[day === null ? Math.floor(random() * possible.length) : Math.floor(day / lands.length) % possible.length]];
  const between = ([first, last]: readonly [number, number]) => first + Math.floor(random() * (last - first + 1));
  const arrivals = INVADERS_ARRIVE.map(between);
  const setbackStrikes = between(SETBACK_STRIKES);
  // A field is dealt as the meadow it is at first. What it becomes is up to the player
  const atHome = (id: string) => (isField ? atHomeInField(byId.get(id)!, OPEN) : belongsIn(byId.get(id)!.habitat, setting));

  // On some days a pest of the trees of this land takes the place of one invasive plant. Never two days
  // running, and not each time where there is only one, or it would soon be dull
  const pests = invaders.filter(i => !PLANT_FORMS.has(i.species.form) && i.targets.some(atHome));
  const eatersOfPest = (id: string) => [...new Set(symbiosis.filter(x => FOOD_VERBS.has(x.verb) && x.targets.includes(id)).map(x => x.source))];
  const turns = Math.max(2, pests.length);
  const pest = (day ?? Math.floor(random() * 2)) % 2 === 1
    ? pests[(day === null ? Math.floor(random() * turns) : Math.floor(day / (2 * lands.length))) % turns] : undefined;
  if (pest && coming.length > 1 && !isLong) {
    const { species, targets } = pest;
    coming[1] = { species, targets, pest: { eatenBy: eatersOfPest(species.id) } };
    if (random() < 0.5) coming.reverse();
  }
  if (isLong) {
    // All of them come, one after another, with a pest after every two plants
    const plantsFirst = invadersByDay.map((_, i) => invadersByDay[(firstInvader + i) % invadersByDay.length]);
    const pestsToo = pests.map(({ species, targets }) => ({ species, targets, pest: { eatenBy: eatersOfPest(species.id) } }));
    coming.splice(0, coming.length, ...plantsFirst.flatMap((p, i) => (i % 2 === 1 && pestsToo[(i - 1) / 2] ? [p, pestsToo[(i - 1) / 2]] : [p])));
  }
  // What grows here already comes first, so a daily game has those and no others
  const weeds = (begins?.weeds ?? []).filter(id => invadersByDay.some(i => i.species.id === id));
  if (weeds.length > 0) {
    const rest = coming.filter(i => !weeds.includes(i.species.id));
    coming.splice(0, coming.length, ...weeds.map(id => invadersByDay.find(i => i.species.id === id)!), ...(isLong ? rest : rest.filter(i => i.pest)));
  }
  const attacked = new Set(coming.flatMap(i => i.targets));

  const shuffle = <T,>(items: T[]) =>
    items.map(item => ({ item, at: random() })).sort((a, b) => a.at - b.at).map(({ item }) => item);

  // A few species feed very many others. Without this they would be in the deck nearly every day
  const eaters = new Map<string, number>();
  for (const own of needs.values()) for (const p of new Set(own.flatMap(n => n.providers))) eaters.set(p, (eaters.get(p) ?? 0) + 1);
  /** One of these at random, more often those that belong on this land, and less often those that feed everyone */
  const pickFood = (ids: string[]) =>
    ids.map(id => ({ id, at: random() * (eaters.get(id) ?? 1) * (atHome(id) ? 1 : AWAY_ODDS) * (isFamiliar(id) ? 1 : UNFAMILIAR_ODDS) })).sort((a, b) => a.at - b.at)[0].id;
  const chosen = new Set<string>();
  // Adding an animal also adds something for each of its needs, down to the plants.
  const choose = (id: string) => {
    if (chosen.has(id)) return;
    chosen.add(id);
    for (const need of needs.get(id) ?? []) {
      const below = need.providers.filter(p => (depth.get(p) ?? Infinity) < depth.get(id)!);
      // A little-known species is never the only way to feed an animal, if something better known would do
      const known = below.filter(p => !isDiscovery(p));
      const foods = known.length > 0 ? known : below;
      if (!foods.some(p => chosen.has(p))) choose(pickFood(foods));
    }
  };

  const knownFirst = (ids: string[]) => shuffle(ids).sort((a, b) => Number(isDiscovery(a)) - Number(isDiscovery(b)));
  // Without beavers nobody would mend their dam
  // What comes over from the neighbors is counted on as food, on top of the cards, so that it takes none
  // From the player's own patch only what belongs on this land, or it would sit and wait for ever
  const fits = (id: string) => depth.has(id) && atHome(id) && (isBehindDam || !livesOnlyInPond(byId.get(id)!));
  const known = new Set(nextDoor.flatMap(n => n.species));
  const brought = (help?.brought ?? []).filter(id => !known.has(id) && fits(id));
  const fromPatch = (help?.species ?? []).filter(id => !known.has(id) && fits(id) && !brought.includes(id));
  const neighbors: Neighbor[] = [...nextDoor, ...(fromPatch.length > 0 ? [{ name: `Your ${help!.name}`, icon: '🤝', species: fromPatch }] : []),
    ...(brought.length > 0 ? [{ name: 'The river', icon: '🐟', species: brought }] : [])];
  const seeds = (help?.seeds ?? []).filter(id => plants.has(id) && fits(id) && !known.has(id));
  const comers = isLong && version >= 11 && neighbors.length > 0
    ? shuffle(neighbors.flatMap(n => n.species).filter(id => wayOf(byId.get(id)!) && depth.has(id))).sort((a, b) => depth.get(a)! - depth.get(b)!) : [];
  const stock = (help?.stock ?? []).filter(id => plants.has(id) && fits(id) && !known.has(id) && !seeds.includes(id));
  // Something they eat is dealt as well, or they could never come
  brought.forEach(choose);
  [...comers, ...seeds, ...stock].forEach(id => chosen.add(id));
  const places = deckSize + comers.length + seeds.length + stock.length;
  // Nor would anything on an old field hold back the trees by itself
  const builders = available.filter(s => (isBehindDam ? s.builds_dams : isField && s.eats_seedlings) && depth.has(s.id)).map(s => s.id);
  builders.forEach(choose);
  if (isBehindDam && isLong && version >= 10) {
    knownFirst([...plants].filter(id => !chosen.has(id) && atHomeAt(byId.get(id)!, POND))).slice(0, POND_PLANTS).forEach(choose);
  }
  // All of what is here at first, as long as each animal finds what it needs among the rest
  const here = (begins?.species ?? []).filter(id => depth.has(id));
  for (let left = here.length + 1; left > here.length;) {
    left = here.length;
    here.splice(0, here.length, ...here.filter(id => (needs.get(id) ?? []).every(n => n.providers.some(p => p !== id && here.includes(p)))));
  }
  here.forEach(id => chosen.add(id));
  if (isShady) {
    knownFirst([...plants].filter(id => !chosen.has(id) && isShadePlant(byId.get(id)!))).slice(0, isLong ? SHADE_PLANTS : SHADE_PLANTS / 2).forEach(choose);
  }
  if (isField && isLong && version >= 15) {
    knownFirst([...plants].filter(id => !chosen.has(id) && isOpenLife(byId.get(id)!))).slice(0, FIELD_PLANTS).forEach(choose);
  }
  for (const { targets, pest } of coming) {
    knownFirst(targets).slice(0, 3).forEach(choose);
    // There is always an answer to a pest, where nature has one
    knownFirst((pest?.eatenBy ?? []).filter(id => depth.has(id))).slice(0, DRIVES_PEST_OUT + 1).forEach(choose);
  }
  // The first chapter asks for these, so there are enough to choose from
  if (situation?.goal === 'bank') knownFirst([...plants].filter(id => byId.get(id)!.holds_banks)).slice(0, LIVING_BANK + 2).forEach(choose);
  // Enough to choose from to join up the hedges, and all there is of what needs clean gravel, with what it lives on
  if (isHedged) {
    knownFirst([...plants].filter(id => byId.get(id)!.makes_hedge)).slice(0, HEDGE_KINDS + 2).forEach(choose);
    if (isLong) [...needs.keys()].filter(id => depth.has(id) && byId.get(id)!.clean_gravel).forEach(choose);
    // More than one grass, as so much lives on it, and something to hunt what would run wild
    knownFirst([...plants].filter(id => byId.get(id)!.form === 'grass' && byId.get(id)!.habitat?.includes('meadow'))).slice(0, 2).forEach(choose);
    const wild = new Set(available.filter(x => x.outbreaks && depth.has(x.id)).map(x => x.id));
    knownFirst([...new Set(symbiosis.filter(x => x.verb === 'eats' && x.strength !== 'incidental' && x.targets.some(t => wild.has(t)) && depth.has(x.source)).map(x => x.source))]).slice(0, 3).forEach(choose);
  }
  const isHit = (id: string) => !!setback.hits?.(byId.get(id)!);
  knownFirst([...plants].filter(isHit)).slice(0, 3).forEach(choose);
  knownFirst([...plants].filter(id => damagedByDeer(id))).slice(0, 4).forEach(choose);

  // Of a few animals drawn at random, take the one that suits this land and has links to what is already
  // chosen, unless there are many of its kind. Otherwise birds, the best recorded, crowd out frogs and turtles.
  const linksToChosen = (id: string) => new Set(
    symbiosis.flatMap(x => (x.source === id ? x.targets : x.targets.includes(id) ? [x.source] : [])).filter(o => chosen.has(o)),
  ).size;
  const kindOf = (id: string) => id.split('_')[0];
  const discoveries = () => [...chosen].filter(id => isDiscovery(id)).length;
  /** Most of a deck should be species people know, with a few to discover */
  const forFamiliar = isLong && version < 6 ? 3 : 4;
  const knownAs = (id: string) => (isFamiliar(id) ? forFamiliar : !isDiscovery(id) ? 0 : discoveries() < mostDiscoveries ? 0 : -20);
  /** On a field, what would go with the grass comes first, or trees could take over at no loss */
  const needsOpen = (id: string) => (isField && isOpenLife(byId.get(id)!) ? 4 : 0);
  const suits = (id: string) => Math.min(3, linksToChosen(id)) + (atHome(id) ? 3 : 0) + needsOpen(id) + knownAs(id)
    - [...chosen].filter(other => kindOf(other) === kindOf(id)).length / 2;
  let animals = shuffle([...depth.keys()].filter(id => needs.has(id)));
  while (animals.length > 0 && chosen.size < places - 4) {
    const id = animals.slice(0, 5).sort((a, b) => suits(b) - suits(a))[0];
    choose(id);
    animals = animals.filter(other => other !== id);
  }
  // Fill up with the plants that feed the most animals already chosen.
  const feeds = (plant: string) =>
    [...chosen].filter(id => needs.get(id)?.some(n => n.providers.includes(plant))).length;
  // The trees of a shady wood are there already. What it lacks is a floor
  const isMoreShade = (id: string) => isShady && !isFloorPlant(byId.get(id)!);
  const useful = (plant: string) => Math.min(3, feeds(plant)) + (atHome(plant) ? 2 : 0) - (isMoreShade(plant) ? 6 : 0) + needsOpen(plant) + knownAs(plant);
  const spare = shuffle([...plants].filter(p => !chosen.has(p))).sort((a, b) => useful(b) - useful(a));
  const plantCount = () => [...chosen].filter(id => plants.has(id)).length;
  while (spare.length > 0 && (chosen.size < places || plantCount() < MIN_PLANTS)) chosen.add(spare.shift()!);
  if (plantCount() < STARTING_PLANTS || chosen.size < DECK_SIZE / 2) return null;

  // One starting plant is always at risk from an invader, so its arrival matters. A pest needs a tree to come to
  const hosts = new Set(coming.filter(i => i.pest).flatMap(i => i.targets));
  const byUse = [...chosen].filter(id => plants.has(id) && !comers.includes(id)).sort((a, b) => Number(isDiscovery(a)) - Number(isDiscovery(b)) || feeds(b) - feeds(a));
  const threatenedPlant = byUse.filter(id => (hosts.size > 0 ? hosts : attacked).has(id)).slice(0, 1);
  // And one from the setback
  const exposedPlant = threatenedPlant.some(isHit) ? [] : byUse.filter(id => isHit(id) && !attacked.has(id)).slice(0, 1);
  const fitsNow = (id: string) => (isBehindDam ? atHomeAt(byId.get(id)!, POND) : isField ? atHomeInField(byId.get(id)!, OPEN) : atHome(id));
  // The rest are plants of this kind of land where possible
  const others = shuffle(byUse.filter(id => !attacked.has(id) && !exposedPlant.includes(id)).sort((a, b) => Number(fitsNow(b)) - Number(fitsNow(a))).slice(0, 7));
  const start = here.length > 0 ? here : [...threatenedPlant, ...exposedPlant, ...others].slice(0, STARTING_PLANTS);
  start.push(...seeds.filter(id => !start.includes(id)));
  // A pond is never without algae, unless it drained before the game began
  start.push(...comers.filter(id => byId.get(id)!.form === 'algae' && fitAt(byId.get(id)!, situation?.water ?? POND) !== 'none'));
  // Plants and plant eaters tend to turn up first, hunters later. Little-known species wait until the game is under way.
  const deck = [...chosen]
    .filter(id => !start.includes(id) && !comers.includes(id))
    .map(id => ({ id, at: (isDiscovery(id) ? 0.25 + random() * 0.75 : random()) + depth.get(id)! * 0.08 }))
    .sort((a, b) => a.at - b.at)
    .map(({ id }) => id);
  // Something that eats a pest is among the first cards, or it would come too late to matter
  for (const { pest } of coming) {
    const first = deck.findIndex(id => pest?.eatenBy.includes(id));
    if (first >= EATER_WITHIN) deck.splice(Math.floor(random() * EATER_WITHIN), 0, ...deck.splice(first, 1));
  }

  for (const id of builders) {
    const at = deck.indexOf(id);
    if (at >= EATER_WITHIN) deck.splice(Math.floor(random() * EATER_WITHIN), 0, ...deck.splice(at, 1));
  }

  // What can live on the ground as it is now comes before what has to wait for it to change
  const water = situation?.water ?? POND;
  const woody = situation?.woody ?? OPEN;
  if (situation && (isBehindDam || isField)) {
    const isReady = (id: string) => (isBehindDam ? fitAt(byId.get(id)!, water, true) : growthFit(byId.get(id)!, woody)) !== 'none';
    deck.splice(0, deck.length, ...deck.filter(isReady), ...deck.filter(id => !isReady(id)));
  }

  // What the fish of an opened stream eat comes early, with what that needs itself, or opening it would show too late
  const isHere = new Set([...start, ...comers]);
  const first: string[] = [];
  const bringFood = (id: string) => (needs.get(id) ?? []).forEach(({ providers }) => {
    if (providers.some(p => isHere.has(p))) return;
    const [food] = providers.filter(p => deck.includes(p) && depth.get(p)! < depth.get(id)!).sort((a, b) => depth.get(a)! - depth.get(b)!);
    if (!food) return;
    isHere.add(food);
    bringFood(food);
    first.push(food);
  });
  brought.forEach(bringFood);
  if (first.length > 0) deck.splice(0, deck.length, ...first, ...deck.filter(id => !first.includes(id)));

  // Every pond species of the place that was not dealt, as long as it can find food here. No fish: a pond
  // for frogs does best without them
  const dealt = start.length + deck.length;
  const deckOnly = new Set(chosen);
  const waitingFor = (livesThere: (species: Species) => boolean): string[] => {
    const waiting = new Set([...plants, ...needs.keys()].filter(id => !chosen.has(id) && livesThere(byId.get(id)!)));
    const here = new Set(deckOnly);
    const coming: string[] = [];
    for (let found = true; found;) {
      found = false;
      for (const id of shuffle([...waiting])) {
        if (!(needs.get(id) ?? []).every(n => n.providers.some(p => p !== id && here.has(p)))) continue;
        waiting.delete(id);
        here.add(id);
        chosen.add(id);
        coming.push(id);
        found = true;
      }
    }
    return coming;
  };
  const pondLife = isLong && version >= 3 && !isBehindDam && !isField && !isShady && !isHedged ? waitingFor(livesInPond) : [];
  // A tidal marsh has no creek to dam
  const canDam = isLong && version >= 5 && land !== 'marsh' && !isBehindDam && !isField && !isShady && !isHedged;
  const wetLife = canDam ? waitingFor(likesWetGround) : [];
  // Enough to choose from for a living bank, which the second chapter asks for
  const holdsBank = (id: string) => !!byId.get(id)!.holds_banks;
  const spareBank = canDam && version >= 7
    ? shuffle([...plants].filter(id => !chosen.has(id) && holdsBank(id))).slice(0, Math.max(0, LIVING_BANK + 2 - [...chosen].filter(holdsBank).length)) : [];
  spareBank.forEach(id => chosen.add(id));
  // More plants for the third chapter, or there would be nothing left to add by then
  const laterPlants = isLong && version >= 14
    ? knownFirst([...plants].filter(id => !chosen.has(id) && (isBehindDam || atHome(id)) && !livesOnlyInPond(byId.get(id)!))).slice(0, LATER_PLANTS) : [];
  laterPlants.forEach(id => chosen.add(id));

  const eatenByDeer = new Set(symbiosis.filter(x => x.source === grazer && FOOD_VERBS.has(x.verb)).flatMap(x => x.targets));
  const links = new Map<string, Link>();
  for (const sym of symbiosis) {
    const { source, targets, verb } = sym;
    if (verb === 'suppresses' || !chosen.has(source)) continue;
    for (const target of targets) {
      const key = [source, target].sort().join('|');
      if (chosen.has(target) && !links.has(key)) {
        links.set(key, { from: source, to: target, words: wordsOf(sym) });
      }
    }
  }

  const eats = new Map<string, string[]>();
  for (const { source, targets, verb, takes } of symbiosis) {
    // Droppings are not a bite out of whoever left them
    if (takes?.every(part => part === 'droppings') || !WEARING_VERBS.has(verb) || !needs.has(source) || !chosen.has(source)) continue;
    eats.set(source, [...new Set([...(eats.get(source) ?? []), ...targets.filter(t => chosen.has(t))])]);
  }

  const hunters = new Map<string, string[]>();
  for (const [hunter, prey] of eats) for (const p of prey) if (needs.has(p)) hunters.set(p, [...(hunters.get(p) ?? []), hunter]);

  // Every link is worked out by now, so what waits for a later chapter is only a matter of when it is dealt
  const split = isLong && version >= 7 ? chaptersOf({
    setting, speciesById: byId, needs, eats, hunters, start, comers, hasNeighbors: nextDoor.length > 0 && comers.length > 0, deck, pondLife, wetLife, spareBank,
    pestEaters: coming.flatMap(i => (i.pest ? [i.pest.eatenBy] : [])), skipsWater: isBehindDam || isField || isShady || isHedged || land === 'marsh',
    hasGrazer: !!grazer, hasAllFour: version >= 8,
    isAboutLand: version >= 19,
    situation, laterPlants, holdsPlants: version >= 14, handsOff: version >= 14 ? HANDS_OFF : HANDS_OFF_BEFORE,
    isBest: id => (isBehindDam ? atHomeAt(byId.get(id)!, POND, true) : atHome(id)),
    isRare: id => isThreatened(byId.get(id)!),
    pillarsAmong: ids => pillarsOf({ links: [...links.values()], speciesById: byId }, ids).size,
  }) : null;

  return {
    seed,
    setting,
    ...(isBehindDam && { startWater: water }),
    ...(isField && { startWoody: woody }),
    ...(isShady && { startLight: DEEP_SHADE }),
    ...(weeds.length > 0 && { startCover: Object.fromEntries(weeds.map(id => [id, 1])) }),
    ...(comers.length > 0 && { comers, neighbors }),
    ...(help && { help, seeds, stock: stock.filter(id => !start.includes(id)) }),
    ...(isLong && isSlowSeed(seed) && { isSlow: true }),
    ...(isLong && levelOf(seed) !== 'usual' && { level: levelOf(seed) }),
    ...(grazer && isLong && deerBreedAt !== 1 && { deerBreedAt }),
    ...(isLong && opens && { opens }),
    ...(isLong && roads && { roads }),
    eats,
    hunters,
    ...(isLong && version >= 3 && { pondLife, ...(split ? { chapters: split.chapters, waterLife: split.waterLife, topHunters: split.topHunters } : { standsAt: Math.ceil(dealt * STANDS_WITH) }) }),
    ...(canDam && { wetLife }),
    ...(isLong && version >= 4 && { takesBox: [...chosen].filter(id => byId.get(id)!.nest_boxes) }),
    ...(isLong && { isLong, setbacks: [
      ...possible, ...(longOnly && version >= longOnly.rules ? longOnly.setbacks : []),
    ].map(id => SETBACKS[id]).sort((a, b) => Number(b === setback) - Number(a === setback)) }),
    speciesById: byId,
    needs: new Map([...needs].filter(([id]) => chosen.has(id)).map(([id, own]) => [
      // Pond life goes last, as the first is what a card names
      id, own.map(n => ({ ...n, providers: n.providers.filter(p => chosen.has(p)).sort((a, b) => Number(pondLife.includes(a)) - Number(pondLife.includes(b))) })),
    ])),
    ...(isLong && version >= 15 && { soft: new Map([...needs.keys()].filter(id => chosen.has(id) && !comers.includes(id)).map(id => [id, collectSoft(id, symbiosis, p => chosen.has(p))])) }),
    links: [...links.values()],
    start,
    deck: split?.deck ?? deck,
    invaders: coming.map((i, n) => ({
      ...i,
      targets: i.targets.filter(t => chosen.has(t)),
      ...(isLong ? { arrives: arrivals[0] + n * level.invaderEvery, every: coming.length * level.invaderEvery } : { arrives: weeds.includes(i.species.id) ? 0 : arrivals[n] ?? arrivals[1] }),
      ...(i.pest && { pest: { eatenBy: i.pest.eatenBy.filter(id => chosen.has(id)), ...(isLong && version >= 18 && i.species.only_slowed && { onlySlowed: true }) } }),
    })),
    setback,
    setbackStrikes,
    grazer,
    grazing: rules.grazing,
    herd: grazer ? Math.min(rules.grazing?.capacity ?? MOST_DEER, situation?.herd ?? rules.grazing?.start ?? STARTING_HERD) : 0,
    ...(!isLong && { isCalm: true }),
    browsed: new Map([...chosen].filter(id => plants.has(id) && (damagedByDeer(id) || eatenByDeer.has(id)))
      .map(id => [id, damagedByDeer(id)])),
    wish: isLong ? null : wishFor(day, random, deck, depth, atHome, !!grazer),
  };
}

export function startGame(board: Board): GameState {
  const empty: GameState = {
    turn: 0,
    ...(board.isLong && (board.rules ?? 1) >= 23 && { store: initialStore(profiles[board.setting.id], board.startWater) }),
    ...(board.weatherTrial && (board.rules ?? 1) < 23 && { dam: { height: POND, leak: 1, outlet: false } }),
    ...(board.startWater !== undefined && { water: board.startWater }),
    ...(board.startWoody !== undefined && { woody: board.startWoody }),
    ...(board.startLight !== undefined && { light: board.startLight, opened: 0 }),
    effort: STARTING_EFFORT,
    patch: [...board.start],
    row: [],
    deck: board.deck,
    count: Object.fromEntries(board.start.map(id => [id, Math.min(board.seeds?.includes(id) ? NEW_PLANTS : board.needs.has(id) ? STARTING_ANIMALS : STARTING_STAND, mostOf(board, { water: board.startWater, woody: board.startWoody, light: board.startLight }, id))])),
    herd: board.herd,
    herdBirths: 0,
    mostDeer: board.herd,
    culls: 0,
    cover: board.startCover ?? {},
    regrowing: {},
    fenced: [],
    wallUntil: 0,
    isHunted: false,
    volunteers: 0,
    lost: [],
    isProtected: false,
    held: false,
    wished: false,
    news: [],
  };
  const row = drawCards(board, empty, [], board.deck, ROW_SIZE);
  const state = gather(board, { ...empty, row, deck: board.deck.filter(id => !row.includes(id)) }, []);
  return board.isLong ? keepWishNear(board, { ...state, long: { wish: nextWish(board, state, 0), wishes: 0, weathered: 0, strikes: board.setbackStrikes, lastLoss: 0, ...(board.chapters && { chapter: 1, began: 0 }) } }) : state;
}

/** What decides how wet the ground is */
type Ground = Pick<GameState, 'store' | 'long' | 'water' | 'woody' | 'light'>;
/** Daily games have no rules of their own, and always follow the newest */
const isSince14 = (board: Board) => (board.rules ?? LONG_RULES) >= 14;
/** Whether plants of damp ground are at home on the edge of a pond */
const hasEdge = isSince14;
/** How well the ground suits a species. Always right where neither water nor woods come and go */
const groundFit = (board: Board, state: Ground, id: string): Fit => {
  const species = board.speciesById.get(id)!;
  if (state.store && board.pondLife?.includes(id)) {
    return state.store.hollow ? fitAt(species, POND, true) : 'none';
  }
  return state.water !== undefined ? fitAt(species, state.water, hasEdge(board)) : state.woody !== undefined ? growthFit(species, state.woody)
    : state.light !== undefined ? lightFit(species, state.light) : 'full';
};

export const isPlant = (species: Species) => PLANT_FORMS.has(species.form);
export const isFungus = (species: Species) => FUNGI_FORMS.has(species.form);
export const isThreatened = (species: Species) => THREATENED.has(species.conservation_status ?? '');
/** A daily game ends after its last turn. A long one stops at the end of its first chapter, until the player goes on */
export const isOver = (state: GameState) => (state.long?.chapter ? !!state.long.isDone : state.long ? !!state.long.stood && !state.long.wentOn : state.turn >= TURNS);

const livesOnlyInPond = (species: Species) => !!species.habitat?.length && species.habitat.every(h => h === 'pond' || h === 'lake');
const livesInPond = (species: Species) => !!species.habitat?.includes('pond') && species.form !== 'fish';
/** True for a species of this kind of land, and for pond life once there is a pond */
export function isAtHome(board: Board, state: Ground, id: string): boolean {
  const species = board.speciesById.get(id)!;
  if (state.water !== undefined) return atHomeAt(species, state.water, hasEdge(board));
  if (state.woody !== undefined) return atHomeInField(species, state.woody);
  if (state.light !== undefined) return belongsIn(species.habitat, board.setting) && lightFit(species, state.light) === 'full';
  return belongsIn(species.habitat, board.setting) || (!!state.long?.hasPond && livesInPond(species)) || (isWet(state) && likesWetGround(species));
}

const WET_GROUND = new Set(WET_HABITATS);
/** Plants go by their wetland rating, animals by where they are known to live */
export const likesWetGround = (species: Species) =>
  (PLANT_FORMS.has(species.form) ? species.wetland_rating === 'OBL' || species.wetland_rating === 'FACW' : !!species.habitat?.some(h => WET_GROUND.has(h)));
export const likesDryGround = (species: Species) => species.wetland_rating === 'FACU' || species.wetland_rating === 'UPL';
/** True while a dam holds the water back */
export const isWet = (state: Pick<GameState, 'long'>) => state.long?.damUntil !== undefined;
/** True for a plant that has less room now, because the ground is wet */
export const isTooWet = (board: Board, state: Ground, id: string) => {
  const species = board.speciesById.get(id)!;
  if (state.water === undefined) return isWet(state) && likesDryGround(species);
  // Wrong now, and right with less water
  return fitAt(species, state.water, hasEdge(board)) !== 'full' && WATER.some((_, less) => less < state.water! && fitAt(species, less) === 'full');
};
/** False for life of a pond when the water is gone, and for life of a meadow when trees stand on it */
export const hasGround = (board: Board, state: Ground, id: string) => groundFit(board, state, id) !== 'none';
/** What a species thinks of the ground here, in few words, or null when it is right */
export function groundNote(board: Board, state: Ground, id: string): string | null {
  if (isTooWet(board, state, id)) return state.water !== undefined && state.water >= MARSH && isPlant(board.speciesById.get(id)!) ? 'Grows higher up the bank' : 'Likes it drier';
  if (groundFit(board, state, id) === 'full') return null;
  if (state.light !== undefined) return !hasGround(board, state, id) ? 'Needs sun' : wantsMoreLight(board.speciesById.get(id)!, state.light) ? 'Likes more light' : 'Likes more shade';
  if (state.woody !== undefined) return !hasGround(board, state, id) ? 'Needs open land' : state.woody === OPEN ? 'Wants taller cover' : 'Likes it more open';
  return hasGround(board, state, id) ? 'Likes it wetter' : 'Needs more water';
}
/** What can no longer live here with this much water */
export const leftDry = (board: Board, state: Pick<GameState, 'patch'>, water: number) => state.patch.filter(id => fitAt(board.speciesById.get(id)!, water) === 'none');
/** How many here can build a dam, and keep it up */
export const damBuilders = (board: Board, state: GameState): number =>
  state.patch.filter(id => board.speciesById.get(id)!.builds_dams).reduce((sum, id) => sum + countOf(board, state, id), 0);

/** True while a dry year lasts */
export const isDry = (state: Pick<GameState, 'turn' | 'long'>) => !!state.long?.dry && state.turn <= state.long.dry.until;
/** Where the water would end up after so many dry turns, with as many beavers as now */
export const lowestInDryYear = (board: Board, state: GameState, turns: number): number =>
  (damBuilders(board, state) >= BEAVERS_DAM ? state.water! : Math.max(MEADOW, state.water! - Math.floor(turns / DRY_FALLS_EVERY)));
/** In a dry year only what stands in water still grows */
const growsInDryYear = (board: Board, state: Pick<GameState, 'water'>, id: string) => {
  const species = board.speciesById.get(id)!;
  return state.water! >= MARSH && (species.form === 'algae' || species.wetland_rating === 'OBL');
};

function scheduledSetback(board: Board, strikes: number) {
  const index = Math.round((strikes - board.setbackStrikes) / LONG_SETBACK_EVERY);
  return board.setbacks?.[index % board.setbacks.length] ?? board.setback;
}

/** The setback that is on its way, or was the last one, and the turn it strikes after */
export function setbackOf(board: Board, state: GameState): { setback: Setback; strikes: number } {
  const strikes = state.long?.strikes ?? board.setbackStrikes;
  const setback = state.long ? scheduledSetback(board, strikes) : board.setback;
  if (state.store && (setback.id === 'dam_break' || setback.id === 'dry_year')) {
    return { strikes, setback: { ...setback, hits: () => false, protect: undefined,
      does: setback.id === 'dam_break' ? 'damages the crest before work' : 'alternates dry and steady weather for six turns' } };
  }
  if (state.dam && (setback.id === 'dry_year' || setback.id === 'dam_break')) {
    // Retain the chapter checkpoint and the original blight schedule.
    return { strikes, setback: { ...setback, id: 'dam_break', name: 'Weather check', icon: '🌦️',
      does: 'checks whether animals stayed this turn', hits: () => false, protect: undefined } };
  }
  if (setback.id === 'dry_year' && state.water !== undefined) {
    const lowest = lowestInDryYear(board, state, DRY_LASTS);
    return { setback: { ...setback, hits: (s: Species) => fitAt(s, lowest) === 'none' }, strikes };
  }
  if (setback.id === 'dam_break' && state.water !== undefined) {
    const { water } = state;
    const now = water === MEADOW ? EMPTY_BREAK : damBuilders(board, state) >= damKeepers(board) ? MENDED_BREAK : { hits: (s: Species) => fitAt(s, afterBreak(water)) === 'none' };
    return { setback: { ...setback, ...now }, strikes };
  }
  return { setback: setback.id === 'drought' && isWet(state) ? { ...setback, ...WATERED_DROUGHT } : setback, strikes };
}

/** The turn after which an invader comes next, or null when it won't */
export function nextArrival({ arrives, every }: Invader, turn: number): number | null {
  if (arrives > turn) return arrives;
  return every ? arrives + every * (Math.floor((turn - arrives) / every) + 1) : null;
}

/** An answer to a problem is among this many next cards */
const ANSWER_WITHIN = 5;
/** Beavers with fewer kinds of food than this are one bad turn away from trouble */
const BEAVER_FOODS = 3;

/** What the patch is short of, each with the species that would help: hunters of what runs wild, a beaver for the pond, and food for it */
function answersFor(board: Board, state: GameState): string[][] {
  if (!state.long || (board.rules ?? 1) < 12 || board.animalsCome) return [];
  const isBuilder = (id: string) => !!board.speciesById.get(id)!.builds_dams;
  const answers = state.patch.filter(id => isUnhunted(board, state.patch, id)).map(id => board.hunters.get(id)!);
  const here = state.patch.filter(isBuilder);
  const builders = here.length > 0 ? here : state.water ? [...board.needs.keys()].filter(isBuilder) : [];
  if (here.length === 0 && builders.length > 0) answers.push(builders);
  for (const id of builders) {
    const foods = [...new Set(board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers))];
    const missing = foods.filter(f => !state.patch.includes(f));
    if (foods.length - missing.length < BEAVER_FOODS) answers.push(missing);
  }
  return answers;
}

/** Moves one answer to each problem up the pile, unless one is on offer or close already */
function keepAnswersNear(board: Board, state: GameState): GameState {
  const close = state.deck.slice(0, ANSWER_WITHIN);
  const picked = new Set<string>();
  for (const answer of answersFor(board, state)) {
    const helps = (id: string) => answer.includes(id) && canLive(board, state, id);
    if (state.row.some(helps)) continue;
    const found = state.deck.find(helps);
    if (found) picked.add(found);
  }
  if ([...picked].every(id => close.includes(id))) return state;
  // All of them move together, or one would push another out of reach
  const rest = state.deck.filter(id => !picked.has(id));
  const at = Math.max(0, ANSWER_WITHIN - picked.size);
  return { ...state, deck: [...rest.slice(0, at), ...picked, ...rest.slice(at)] };
}

/** A wished-for animal is among this many next cards, and stays there until it comes */
const LONG_WISH_WITHIN = 15;
function keepWishNear(board: Board, before: GameState): GameState {
  const state = keepAnswersNear(board, before);
  const wish = state.long?.wish;
  if (board.animalsCome) {
    if (wish?.kind !== 'bring' || !state.deck.includes(wish.id) || nearbyOf(board, state).includes(wish.id)) return state;
    return { ...state, deck: [wish.id, ...state.deck.filter(id => id !== wish.id)] };
  }
  if (wish?.kind !== 'bring' || state.deck.indexOf(wish.id) < LONG_WISH_WITHIN) return state;
  const deck = state.deck.filter(id => id !== wish.id);
  return { ...state, deck: [...deck.slice(0, LONG_WISH_WITHIN - 1), wish.id, ...deck.slice(LONG_WISH_WITHIN - 1)] };
}

/** The wishes of a long game take turns. Each asks for a little more than there is */
const LONG_WISHES = ['bring', 'group', 'calm', 'hunters', 'thriving'] as const;

/** The wish after this many came true: always something the patch does not have yet. */
function nextWish(board: Board, state: GameState, granted: number): Wish {
  const random = seededRandom(`${(board.rules ?? 1) >= 22 ? dealOf(board.weatherTrial || board.valleyTrial ? plainSeed(board.seed) : board.seed) : board.seed}/wish/${granted}`);
  const pick = <T,>(items: T[]): T | undefined => items[Math.floor(random() * items.length)];
  const all = [...state.patch, ...state.row, ...state.deck];
  const isHunter = (id: string) => !!board.eats.get(id)?.some(p => board.needs.has(p));
  // Once a pond fish was wished for in dry woods, and the wish stayed open for eighty turns
  const suitsLand = (board.rules ?? 1) >= 7;
  const make = (kind: (typeof LONG_WISHES)[number]): Wish | null => {
    switch (kind) {
      case 'bring': {
        const id = pick([...state.row, ...state.deck.slice(0, LONG_WISH_WITHIN)].filter(id => isHunter(id) && hasGround(board, state, id) && WORTH_WISHING_FOR.test(id) && (!suitsLand || isAtHome(board, state, id))));
        return id ? { kind, id } : null;
      }
      case 'group': {
        const supply = (g: GroupId) => all.filter(id => isInGroup(id, g)).length;
        const have = (g: GroupId) => state.patch.filter(id => isInGroup(id, g)).length;
        const group = pick((['bird', 'mammal', 'insect'] as GroupId[]).filter(g => supply(g) >= Math.max(4, have(g) + 2)));
        return group ? { kind, group, count: Math.max(4, have(group) + 2) } : null;
      }
      case 'hunters': {
        const count = Math.max(3, state.patch.filter(isHunter).length + 2);
        return all.filter(isHunter).length >= count ? { kind, count } : null;
      }
      case 'thriving': {
        const count = Math.max(3, state.patch.filter(id => isThriving(board, state, id)).length + 2);
        return all.filter(id => board.needs.has(id)).length >= 2 * count ? { kind, count } : null;
      }
      case 'calm': return { kind, turns: 5 + Math.min(10, granted), since: state.turn };
    }
  };
  for (let i = granted; ; i++) {
    const wish = make(LONG_WISHES[i % LONG_WISHES.length]);
    if (wish) return wish;
  }
}

const listNames = (board: Board, ids: string[]) => ids.map(id => nameOf(board, id)).join(', ').replace(/, ([^,]*)$/, ' and $1');

export function nameOf(board: Board, id: string): string {
  const species = board.speciesById.get(id);
  return species?.short_name ?? getCommonName(species?.common_name ?? id);
}

/** How many of a species the patch holds. A species with no count yet has just arrived */
export function countOf(board: Board, state: Pick<GameState, 'count'>, id: string): number {
  return state.count[id] ?? (board.needs.has(id) ? NEW_ANIMALS : NEW_PLANTS);
}

/** True for a species that nests in holes and has no boxes yet */
export const lacksBox = (board: Board, state: Pick<GameState, 'long'>, id: string) =>
  !!board.takesBox?.includes(id) && !state.long?.boxes?.includes(id);

/** Those that boxes would help now: first a card that lacks a home, then animals here that have food for more */
export function wantBox(board: Board, state: GameState): string[] {
  const homeless = [
    ...[...state.row, ...nearbyOf(board, state)].filter(id => lacksBox(board, state, id) && missingFor(board, state, id).some(n => n.isHome)),
    ...state.patch.filter(id => lacksBox(board, state, id) && risksOf(board, state, id).some(n => n.kind === 'home')),
  ];
  const crowded = state.patch.filter(id => !homeless.includes(id) && lacksBox(board, state, id) && countOf(board, state, id) >= HOLES_HOLD && Math.floor(foodFor(board, state, id) / FOOD_EACH) > HOLES_HOLD);
  return [...homeless, ...crowded];
}

/** The most of a species there can ever be here. Plants from another kind of land never do as well */
export function mostOf(board: Board, state: Ground, id: string): number {
  const isPoor = groundFit(board, state, id) !== 'full';
  const isAway = !board.needs.has(id) && !isAtHome(board, state, id);
  return board.room?.[id] ?? (isPoor ? ROOM_TOO_WET : isAway ? ROOM_AWAY : isTooWet(board, state, id) ? ROOM_TOO_WET : lacksBox(board, state, id) ? HOLES_HOLD : ROOM);
}

/** What hunts an animal here */
export const huntersOf = (board: Board, patch: string[], id: string): string[] => (board.hunters.get(id) ?? []).filter(h => patch.includes(h));

/**
 * A plant eater known for outbreaks, that something in the deck hunts but nothing here does. It keeps
 * growing until its plants are bare, and then starves. Those that nothing is known to hunt are left out,
 * as there would be no answer.
 */
export const isUnhunted = (board: Board, patch: string[], id: string): boolean =>
  !!board.speciesById.get(id)?.outbreaks && board.hunters.has(id) && !!board.eats.get(id)?.some(p => !board.needs.has(p) && patch.includes(p)) && huntersOf(board, patch, id).length === 0;

/** How many the patch can feed or hold: space for a plant, and food for an animal */
export function roomFor(board: Board, state: Pick<GameState, 'patch' | 'count' | 'long' | 'water' | 'woody' | 'light' | 'growing'>, id: string): number {
  const most = mostOf(board, state, id);
  const needs = board.needs.get(id);
  if (!needs) return most;
  return Math.max(1, Math.min(most, risksOf(board, state, id).length > 0 ? AT_RISK_ROOM : ROOM, Math.floor(foodFor(board, state, id) / FOOD_EACH)));
}

/** How many there are of all that an animal can eat here */
export function foodFor(board: Board, state: Pick<GameState, 'patch' | 'count' | 'growing'>, id: string): number {
  const here = grownOf(state);
  const foods = new Set(board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers).filter(p => p !== id && here.includes(p)));
  return [...foods].reduce((sum, p) => sum + countOf(board, state, p), 0);
}

/**
 * Births this turn, or deaths when negative. Births rise with the number there already, and fall as the
 * room fills up. With more than there is room for, half of those too many are lost.
 */
export function birthsOf(board: Board, state: Pick<GameState, 'patch' | 'count' | 'long' | 'water' | 'woody' | 'light' | 'growing'>, id: string): number {
  if (state.growing?.[id]) return 0;
  const have = countOf(board, state, id);
  if (isUnhunted(board, state.patch, id)) {
    const isBare = !board.eats.get(id)!.some(p => !board.needs.has(p) && state.patch.includes(p) && countOf(board, state, p) > SPARED);
    return isBare ? -Math.floor(have / 2) : Math.min(mostOf(board, state, id) - have, Math.ceil(have / 2));
  }
  const room = roomFor(board, state, id);
  if (have === room) return 0;
  if (have > room) return -Math.ceil((have - room) / 2);
  return Math.min(room - have, Math.max(1, Math.round((have * (room - have)) / room)));
}

/** Plant eaters that nothing here hunts, and that are too many for the plants */
export function runaways(board: Board, state: Pick<GameState, 'patch' | 'count'>): string[] {
  return state.patch.filter(id => countOf(board, state, id) >= RUNAWAY_AT && isUnhunted(board, state.patch, id));
}

/** The plants that runaway animals strip at the end of this turn: each the one it eats that there is most of. */
export function strippedNext(board: Board, state: Pick<GameState, 'patch' | 'count'>): { id: string; by: string }[] {
  return runaways(board, state).map(by => {
    const plants = board.eats.get(by)!.filter(p => !board.needs.has(p) && state.patch.includes(p));
    return { id: plants.reduce((most, p) => (countOf(board, state, p) > countOf(board, state, most) ? p : most)), by };
  });
}

/**
 * Animals take from whatever they eat that there is most of. So hunters keep their prey down, and a
 * varied patch spreads the load. They always leave a few, as rare prey is hard to find.
 */
function feed(board: Board, state: GameState): GameState {
  const count = { ...state.count };
  for (const id of state.patch) {
    let prey: string | null = null;
    for (const p of board.eats.get(id) ?? []) if (count[p] !== undefined && (prey === null || count[p] > count[prey])) prey = p;
    if (prey === null) continue;
    count[prey] -= Math.max(0, Math.min(Math.ceil(state.count[id] / EATERS_PER_MEAL), count[prey] - SPARED));
  }
  return { ...state, count };
}

/** Every species breeds at once, each from how things stood before */
function breed(board: Board, state: GameState): GameState {
  const isStunted = (id: string) => state.store ? !!state.store.empty && isPlant(board.speciesById.get(id)!)
    && !likesDryGround(board.speciesById.get(id)!) && !board.pondLife?.includes(id) : isDry(state) && !board.needs.has(id) && !growsInDryYear(board, state, id);
  return { ...state, count: Object.fromEntries(state.patch.map(id => [id, countOf(board, state, id) + (isStunted(id) ? Math.min(0, birthsOf(board, state, id)) : birthsOf(board, state, id))])) };
}

/** The plants a nursery can raise: those of the patch, not ones that came over by themselves */
export const raisable = (board: Board, state: GameState): string[] =>
  state.patch.filter(id => isPlant(board.speciesById.get(id)!) && !board.comers?.includes(id));

/** What the nursery raises next: the chosen plant while it is here with room, or else the scarcest with room */
export function raisedNext(board: Board, state: GameState): string | undefined {
  if (!state.long?.hasNursery) return undefined;
  const withRoom = raisable(board, state).filter(id => countOf(board, state, id) < roomFor(board, state, id));
  const { raises } = state.long;
  if (raises && withRoom.includes(raises)) return raises;
  const scarce = withRoom.sort((a, b) => countOf(board, state, a) - countOf(board, state, b));
  if (!board.valleyTrial || scarce.length < 2) return scarce[0];
  const pool = scarce.slice(0, 3).filter(id => id !== state.long!.lastRaised);
  return pool[state.turn % pool.length];
}

/** How the news of work that others do for the player begins. The story of a game is told from it */
export const HELPERS_DID = { nursery: 'Your nursery planted out', crew: 'Your trained volunteers pulled out', mow_plan: 'A third of the field was mown' } as const;

/** The nursery plants out young ones */
function raise(board: Board, state: GameState): GameState {
  const id = raisedNext(board, state);
  if (!id) return state;
  if (board.valleyTrial) state = { ...state, long: { ...state.long!, lastRaised: id } };
  const count = Math.min(roomFor(board, state, id), countOf(board, state, id) + NURSERY_GROWS);
  return { ...state, count: { ...state.count, [id]: count }, news: [...state.news, `${HELPERS_DID.nursery} ${count - countOf(board, state, id)} ${nameOf(board, id)}.`] };
}

export function unmetNeeds(board: Board, patch: string[], id: string, boxes: string[] = []): Need[] {
  return (board.needs.get(id) ?? []).filter(need => !need.providers.some(p => patch.includes(p)) && !(need.isHome && boxes.includes(id)));
}

/** "Can't live without milkweed" says it all; listing other foods as well would mislead */
export function missingFor(board: Board, state: GameState, id: string): Need[] {
  const unmet = unmetNeeds(board, grownOf(state), id, state.long?.boxes);
  const critical = unmet.filter(need => need.kind === 'critical');
  return critical.length > 0 ? critical : unmet;
}

/**
 * The usual food or home that this animal lacks here, so that it is at risk. Not where animals come by
 * themselves, as it is no choice of the player there
 */
export function risksOf(board: Board, { patch, long }: Pick<GameState, 'patch' | 'long'>, id: string): SoftNeed[] {
  if (board.animalsCome) return [];
  const isVaried = () => new Set(board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers).filter(p => p !== id && patch.includes(p))).size >= VARIED_DIET;
  return (board.soft?.get(id) ?? []).filter(n => !n.providers.some(p => patch.includes(p)) && !(n.kind === 'home' ? long?.boxes?.includes(id) : isVaried()));
}

/** What would settle an animal at risk, those on offer first: another kind of food, or a home */
export function settlersOf(board: Board, state: GameState, id: string, { kind, providers }: SoftNeed): string[] {
  const any = kind === 'home' ? providers : board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers);
  return [...new Set(any)].filter(p => p !== id && !state.patch.includes(p)).sort((a, b) => Number(state.row.includes(b)) - Number(state.row.includes(a)));
}

/** Animals at risk here that adding this species would settle */
export const settledBy = (board: Board, state: GameState, id: string): string[] =>
  state.patch.filter(a => risksOf(board, state, a).length > 0 && risksOf(board, { ...state, patch: [...state.patch, id] }, a).length === 0);

/** The animals that leave first when the coming setback strikes. None where the land itself holds it off */
export function firstToLeave(board: Board, state: Pick<GameState, 'patch' | 'long'>, { id }: Setback): string[] {
  if (isHeldByPlants(board, state.patch, id) || id === 'blight' && isMixed(board, state.patch)) return [];
  return state.patch.filter(a => risksOf(board, state, a).length > 0);
}

/** The invader that is here and would kill this species. */
export function blockerOf(board: Board, state: GameState, id: string): Invader | undefined {
  return board.invaders.find(i => state.cover[i.species.id] > 0 && i.targets.includes(id));
}

/** The patch has what this species needs, whatever it costs. */
export function canLive(board: Board, state: GameState, id: string): boolean {
  return !blockerOf(board, state, id) && hasGround(board, state, id) && unmetNeeds(board, grownOf(state), id, state.long?.boxes).length === 0;
}

/** The animals waiting nearby: the first in the pile. Only where animals come by themselves */
export const nearbyOf = (board: Board, state: Pick<GameState, 'deck'>): string[] =>
  board.animalsCome ? state.deck.filter(id => board.needs.has(id)).slice(0, NEARBY) : [];

/** Whether more animals wait in the pile than those nearby */
const hasMoreNearby = (board: Board, state: Pick<GameState, 'deck'>): boolean =>
  !!board.animalsCome && state.deck.filter(id => board.needs.has(id)).length > NEARBY;

/** Whether any animal left could come: now, or once there is more of its food or an invader is gone */
export const canMoreCome = (board: Board, state: GameState): boolean =>
  state.deck.some(id => board.needs.has(id) && !['need', 'ground'].includes(lackOf(board, state, id)?.kind ?? ''));

/** What still keeps an animal nearby from coming, or null when it comes at the end of this turn */
export type Lack = { kind: 'invader'; id: string } | { kind: 'need'; need: Need } | { kind: 'ground' } | { kind: 'food'; have: number; takes: number };
export function lackOf(board: Board, state: GameState, id: string): Lack | null {
  const blocker = blockerOf(board, state, id);
  if (blocker) return { kind: 'invader', id: blocker.species.id };
  if (!hasGround(board, state, id)) return { kind: 'ground' };
  const [need] = missingFor(board, state, id);
  if (need) return { kind: 'need', need };
  if (!board.needs.get(id)?.some(n => n.kind === 'food')) return null;
  const takes = isAtHome(board, state, id) ? COMES_AT : COMES_AT_AWAY;
  const have = foodFor(board, state, id);
  return have < takes ? { kind: 'food', have, takes } : null;
}

/**
 * Fills up the animals nearby from the pile, by putting them first in it. A few of them can always be
 * reached with the plants on offer and the others nearby, so there is something to work towards.
 */
function gather(board: Board, state: GameState, staying: string[]): GameState {
  if (!board.animalsCome) return state;
  const near = [...staying];
  const isInReach = (id: string) => unmetNeeds(board, [...state.patch, ...state.row, ...near], id).length === 0;
  while (near.length < NEARBY) {
    const left = state.deck.filter(id => board.needs.has(id) && !near.includes(id));
    if (left.length === 0) break;
    const missing = WITHIN_REACH - near.filter(isInReach).length;
    near.push((missing >= NEARBY - near.length || near.length < missing ? left.find(isInReach) : undefined) ?? left[0]);
  }
  return { ...state, deck: [...near, ...state.deck.filter(id => !near.includes(id))] };
}

/** What could come by itself now, and what still waits for food or water. Those lost come later than those that never came */
export function comersOf(board: Board, state: GameState): { ready: string[]; waiting: string[] } {
  const away = (board.comers ?? []).filter(id => !state.patch.includes(id));
  const waiting = away.filter(id => lackOf(board, state, id) !== null);
  const wasLost = (id: string) => state.lost.some(l => l.id === id);
  return { ready: away.filter(id => !waiting.includes(id)).sort((a, b) => Number(wasLost(a)) - Number(wasLost(b))), waiting };
}

const COMES_BY = { water: 'by water and wind', air: 'through the air', birds: 'on water birds', stream: 'up the stream', land: 'on foot' } as const;
/** The place next door it comes from */
export const neighborOf = (board: Board, id: string) => board.neighbors?.find(n => n.species.includes(id));

/** Its name within a sentence: "the creek", "your Beaver pond" */
export const fromWhere = (board: Board, id: string) => {
  const { name } = neighborOf(board, id)!;
  return name[0].toLowerCase() + name.slice(1);
};

/** The end of a turn with neighbors: one species comes over by itself */
function arrive(board: Board, state: GameState): GameState {
  const [id] = comersOf(board, state).ready;
  if (!id || (state.lost.some(l => l.id === id) && state.turn % COMES_AGAIN_EVERY !== 0)) return state;
  const count = Math.min(board.needs.has(id) ? NEW_ANIMALS : NEW_PLANTS, mostOf(board, state, id));
  return {
    ...state, patch: [...state.patch, id], count: { ...state.count, [id]: count },
    news: [...state.news, `${nameOf(board, id)} came by itself, ${COMES_BY[wayOf(board.speciesById.get(id)!)!]}, from ${fromWhere(board, id)}.`],
  };
}

/** The end of a turn where animals come by themselves: those that find what they need move in */
function settle(board: Board, state: GameState): GameState {
  const near = nearbyOf(board, state);
  const coming = near.filter(id => lackOf(board, state, id) === null).slice(0, COME_AT_ONCE);
  const next = {
    ...state,
    patch: [...state.patch, ...coming],
    count: { ...state.count, ...Object.fromEntries(coming.map(id => [id, Math.min(NEW_ANIMALS, mostOf(board, state, id))])) },
    deck: state.deck.filter(id => !coming.includes(id)),
  };
  const staying = near.filter(id => !coming.includes(id));
  if ((board.rules ?? 1) < 7 || coming.length > 0) return gather(board, next, staying);
  // Nobody came. One that can't be helped by a card makes way for one that lacks nothing, if there is any
  const ready = next.deck.find(id => board.needs.has(id) && !near.includes(id) && lackOf(board, next, id) === null);
  const others = staying.filter(id => state.long?.wish.kind !== 'bring' || state.long.wish.id !== id);
  const leaving = others.find(id => unmetNeeds(board, [...next.patch, ...next.row], id).length > 0) ?? others[0];
  if (!ready || !leaving) return gather(board, next, staying);
  const pile = [...next.deck.filter(id => id !== leaving), leaving];
  return gather(board, { ...next, deck: pile }, staying.map(id => (id === leaving ? ready : id)));
}

export function canAdd(board: Board, state: GameState, id: string): boolean {
  return canDo(board, state, { type: 'add', id });
}

export interface Cost {
  total: number;
  /** Steps above the plants, each one harder */
  step: number;
  /** Food already here beyond the first kind, each one making it easier */
  extraFood: number;
  threatened: boolean;
  /** Added because the species belongs in another kind of land */
  away: number;
}

/**
 * The effort it takes to bring a species in, given what the patch is like now. Plants take 1. An animal
 * takes more for each step up the food chain and if threatened, less 1 for each extra food it finds.
 * Both take more when they belong in another kind of land.
 */
export function costOf(board: Board, state: Pick<GameState, 'patch' | 'long' | 'water' | 'woody' | 'light'>, id: string): Cost {
  const { patch } = state;
  const isAway = !isAtHome(board, state, id);
  if (!board.needs.has(id)) {
    const away = isAway ? AWAY_COST.plant : 0;
    return { total: (board.stock?.includes(id) ? 0 : 1) + away, step: 0, extraFood: 0, threatened: false, away };
  }
  const away = isAway ? AWAY_COST.animal : 0;
  const step = Math.max(1, chainSteps(board, [...patch, id]).get(id)!);
  const foods = new Set(board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers).filter(p => patch.includes(p)));
  const extraFood = Math.max(0, foods.size - 1);
  const threatened = isThreatened(board.speciesById.get(id)!);
  return { total: Math.max(LEAST_ANIMAL_COST, 1 + step * COST_PER_STEP + (threatened ? 1 : 0) + away - extraFood), step, extraFood, threatened, away };
}

/** Animals in the row that could come in next if this species were added now. */
export function unlockedBy(board: Board, state: GameState, id: string): string[] {
  return [...state.row, ...nearbyOf(board, state)].filter(other => other !== id
    && unmetNeeds(board, state.patch, other, state.long?.boxes).length > 0
    && unmetNeeds(board, [...state.patch, id], other, state.long?.boxes).length === 0);
}

/** All it takes to count links */
type Linked = Pick<Board, 'links' | 'speciesById'>;
export function linksOf(board: Pick<Board, 'links'>, patch: string[], id: string): Link[] {
  return board.links.filter(l =>
    (l.from === id && patch.includes(l.to)) || (l.to === id && patch.includes(l.from)));
}

/** A link in few words, told of the species at one end: "Eats fruit of Elderberry", "Eaten by Red Fox" */
export function linkWords(board: Board, link: Link, id: string): string {
  const { label, inverse, whileYoung, many } = link.words;
  const [words, other, end] = link.from === id ? [label, link.to, whileYoung] : [inverse, link.from, many];
  const short = words.replace(/^is (an? )?/, '');
  return `${short.charAt(0).toUpperCase()}${short.slice(1)} ${nameOf(board, other)}${end ? ` ${end}` : ''}`;
}

/** The same as a sentence with both names: "American Crow eats eggs and goslings of Canada Goose" */
export const linkSentence = (board: Board, { from, to, words }: Link): string =>
  [nameOf(board, from), words.label, nameOf(board, to), words.whileYoung].filter(Boolean).join(' ');

/**
 * The longest food chain below each species, from what is at the bottom up to the species itself.
 * A new arrival can lengthen a chain but never shorten one.
 */
export function foodChains(board: Board, patch: string[]): Map<string, string[]> {
  const here = new Set(patch);
  const food = new Map(patch.map(id => [
    id, (board.needs.get(id) ?? []).filter(n => n.kind === 'food').flatMap(n => n.providers).filter(p => here.has(p)),
  ]));
  const top = STEP_POINTS.length - 1;
  // Hunters can eat each other, so a chain may not pass the same species twice
  const climb = (id: string, above: string[]): string[] => {
    let longest: string[] = [];
    for (const p of food.get(id)!) {
      if (longest.length >= top || above.length > top) break;
      if (p === id || above.includes(p)) continue;
      const chain = climb(p, [...above, id]);
      if (chain.length > longest.length) longest = chain;
    }
    return [...longest.slice(-top), id];
  };
  return new Map(patch.map(id => [id, climb(id, [])]));
}

/** Each species' step in its food chain: 0 for plants and fungi, 1 for an animal that feeds on them, and so on. */
export function chainSteps(board: Board, patch: string[]): Map<string, number> {
  return new Map([...foodChains(board, patch)].map(([id, chain]) => [id, chain.length - 1]));
}

export const isKeystone = (board: Pick<Board, 'speciesById'>, id: string) => board.speciesById.get(id)!.is_keystone === true;
export const linksToBePillar = (board: Pick<Board, 'speciesById'>, id: string) => (isKeystone(board, id) ? KEYSTONE_LINKS : PILLAR_LINKS);

/** The species of a patch that many others are linked to. */
export const pillarsOf = (board: Linked, patch: string[]): Set<string> =>
  new Set(patch.filter(id => linksOf(board, patch, id).length >= linksToBePillar(board, id)));

export const isThriving = (board: Board, state: Pick<GameState, 'patch' | 'count'>, id: string) =>
  board.needs.has(id) && countOf(board, state, id) >= THRIVING_AT && !isUnhunted(board, state.patch, id);

/** The score of a patch by itself, or of a whole game with what else counts. */
export function scoreOf(board: Board, patch: string[], { held = false, wished = false, cover = {}, count = {} }: Partial<Pick<GameState, 'held' | 'wished' | 'cover' | 'count'>> = {}): Score {
  const here = new Set(patch);
  let links = 0;
  const linksEach = new Map<string, number>();
  for (const { from, to } of board.links) {
    if (!here.has(from) || !here.has(to)) continue;
    links += 1;
    linksEach.set(from, (linksEach.get(from) ?? 0) + 1);
    linksEach.set(to, (linksEach.get(to) ?? 0) + 1);
  }
  let pillars = 0;
  for (const [id, count] of linksEach) if (count >= linksToBePillar(board, id)) pillars += 1;
  const threatened = patch.filter(id => isThreatened(board.speciesById.get(id)!)).length;
  const chain = [...chainSteps(board, patch).values()].reduce((sum, step) => sum + STEP_POINTS[step], 0);
  const thriving = patch.filter(id => isThriving(board, { patch, count }, id)).length;
  const spread = Object.values(cover).reduce((sum, c) => sum + c, 0);
  const total = chain + links + pillars * PILLAR_BONUS + threatened * THREATENED_BONUS + thriving * THRIVING_BONUS + (held ? HELD_BONUS : 0) + (wished ? WISH_BONUS : 0) - spread * COVER_POINTS;
  return { species: patch.length, chain, links, pillars, threatened, thriving, held, wished, cover: spread, total };
}

/** The wish of this patch in words, and how it is going. */
export function wishOf(board: Board, state: GameState): { text: string; progress: string; met: boolean } | null {
  const wish = state.long?.wish ?? board.wish;
  if (!wish) return null;
  const { met, text } = wishProgress(wish, {
    patch: state.patch,
    herd: state.herd,
    mostDeer: state.mostDeer,
    culls: state.culls,
    turn: state.turn,
    lastLoss: state.long?.lastLoss ?? 0,
    get thriving() {
      return state.patch.filter(id => isThriving(board, state, id)).length;
    },
    animals: state.patch.filter(id => board.needs.has(id)),
    // Worked out only when asked for: the search below looks at thousands of patches
    get hunters() {
      return [...chainSteps(board, state.patch).values()].filter(step => step >= 2).length;
    },
  });
  return { text: wishText(wish, id => nameOf(board, id), !!state.long), progress: text, met };
}

export const totalOf = (board: Board, state: GameState) => scoreOf(board, state.patch, state).total;

/** The plant that the most animals in the patch rely on. */
function mostUsedPlant(board: Board, patch: string[]): string | null {
  let worst: string | null = null;
  let most = 0;
  for (const id of patch) {
    if (!isPlant(board.speciesById.get(id)!) || board.comers?.includes(id)) continue;
    const reliant = patch.filter(other => board.needs.get(other)?.some(n => n.providers.includes(id))).length;
    if (reliant > most) [worst, most] = [id, reliant];
  }
  return worst;
}

/** The trees and shrubs here that hold the stream bank */
export const bankOf = (board: Board, patch: string[]) => patch.filter(id => board.speciesById.get(id)!.holds_banks);
/** True when enough of them stand together to stop a flood */
export const hasLivingBank = (board: Board, patch: string[]) => bankOf(board, patch).length >= LIVING_BANK;
/** The trees and shrubs of country hedges here */
export const hedgeOf = (board: Board, patch: string[]) => patch.filter(id => board.speciesById.get(id)!.makes_hedge);
export const hasHedges = (board: Board, patch: string[]) => hedgeOf(board, patch).length >= HEDGE_KINDS;
/** What grows here stops this setback by itself, with nothing built */
export const isHeldByPlants = (board: Board, patch: string[], id: SetbackId) =>
  (id === 'flood' && hasLivingBank(board, patch)) || ((id === 'runoff' || (id === 'drought' && board.setting.id === 'hedgerows')) && hasHedges(board, patch));

/** The plants the setback would take from this patch, if nothing is done to stop it. */
export function plantsAtRisk(board: Board, patch: string[], { id, hits, hitsAnimals } = board.setback): string[] {
  if (isHeldByPlants(board, patch, id)) return [];
  if (id === 'blight' && isMixed(board, patch)) return [];
  if (hits) return patch.filter(id => (hitsAnimals || isPlant(board.speciesById.get(id)!)) && hits(board.speciesById.get(id)!));
  const plant = mostUsedPlant(board, patch);
  return plant ? [plant] : [];
}

/** True while the setback is still to come and the player has not stopped it. */
export const isExposed = (board: Board, state: GameState) => state.turn < setbackOf(board, state).strikes && !state.isProtected;

/** True for a plant that the coming setback is known to take. */
export function wouldBeHit(board: Board, state: GameState, id: string): boolean {
  const species = board.speciesById.get(id)!;
  const { setback } = setbackOf(board, state);
  if (isHeldByPlants(board, state.patch, setback.id)) return false;
  return isExposed(board, state) && (isPlant(species) || !!setback.hitsAnimals) && !!setback.hits?.(species);
}

export function resistance(board: Board, state: GameState) {
  const plants = state.patch.filter(id => isPlant(board.speciesById.get(id)!));
  const thriving = plants.filter(id => countOf(board, state, id) >= THRIVING_AT);
  const wet = thriving.filter(id => likesWetGround(board.speciesById.get(id)!)).length;
  const strength = Number(thriving.length >= 10) + Number(plants.length >= MIX_KINDS) + Number(wet >= 2 && (state.water ?? 0) >= MARSH);
  return { thriving: thriving.length, kinds: plants.length, wet, strength };
}

export function weedDue(board: Board, state: GameState, turn = state.turn) {
  const weeds = board.invaders.filter(i => !i.pest);
  const elapsed = turn + 1 - state.long!.retreat!.started;
  return elapsed % WEED_INTERVAL === 0 ? weeds[(elapsed / WEED_INTERVAL - 1) % weeds.length] : undefined;
}

export const incomeOf = (board: Board, state: GameState) => (board.animalsCome ? WILD_EFFORT_PER_TURN : EFFORT_PER_TURN) + state.volunteers;

export const pondCost = (board: Board) => (board.chapters ? CHAPTER_POND_COST : POND_COST);

/** False in games begun when there were only two chapters */
const hasAllFour = (board: Board) => !!board.chapters && (board.rules ?? 1) >= 8;

/** Once it has taken root, a patch can help another */
export const canHelp = (state: Pick<GameState, 'long'>) => (state.long?.chapter ?? 1) > 1;
/** Seed is only taken where there is plenty of a plant */
const canGiveSeed = (board: Board, state: GameState, id: string) =>
  !board.standsAlone && canHelp(state) && state.patch.includes(id) && isPlant(board.speciesById.get(id)!) && countOf(board, state, id) >= THRIVING_AT
  && (state.long!.seeds ?? []).length < MOST_SEEDS && !state.long!.seeds?.includes(id);

export const herdAction = (type: string) => ['cull', 'wall', 'hunt', 'fence', 'deer_fence'].includes(type);

/** What a move costs now, or null when there is nothing for it to do. */
export function priceOf(board: Board, state: GameState, move: Move): number | null {
  if (!board.grazer && (herdAction(move.type) || (move.type === 'event' && ['hunters', 'deer_came'].includes(move.id)))) return null;
  switch (move.type) {
    case 'add': return state.row.includes(move.id) && canLive(board, state, move.id) ? costOf(board, state, move.id).total : null;
    case 'pull': return state.cover[move.id] > 0 && !board.invaders.find(i => i.species.id === move.id)?.pest ? pullCost(state.cover[move.id]) : null;
    case 'fence': return state.patch.includes(move.id) && board.browsed.has(move.id) && !state.fenced.includes(move.id) ? FENCE_COST : null;
    case 'box': return lacksBox(board, state, move.id) && [...state.patch, ...state.row, ...nearbyOf(board, state)].includes(move.id) ? BOX_COST : null;
    case 'seed': return canGiveSeed(board, state, move.id) ? SEED_COST : null;
    case 'share': return !board.standsAlone && canHelp(state) && state.long!.hasNursery && !state.long!.isShared ? SHARE_COST : null;
    case 'open': return canHelp(state) && board.opens?.some(o => o.to === move.id) && !state.long!.opened?.includes(move.id) ? OPEN_COST : null;
    case 'ladder': return canHelp(state) && board.opens?.some(o => o.to === move.id && o.ladder) && ![...(state.long!.opened ?? []), ...(state.long!.ladders ?? [])].includes(move.id) ? LADDER_COST : null;
    case 'corridor': return canHelp(state) && board.roads?.some(r => r.to === move.id) && !state.long!.joined?.includes(move.id) ? CORRIDOR_COST : null;
    case 'cull': return state.herd > 0 ? CULL_COST : null;
    case 'wall': return !isLasting(board) && state.herd > 0 && !isWalled(state) && !state.long?.hasDeerFence ? WALL_COST : null;
    // Where animals come by themselves there is half the effort, and the deer cost as much
    case 'hunt': return !state.isHunted && (state.long?.chapter !== 1 || board.animalsCome) ? HUNT_COST : null;
    case 'stepBack': return board.valleyTrial && (state.long?.chapter ?? 0) > 4 && state.volunteers > 0
      && (state.long?.retreat?.paid ?? 0) < PAYMENTS && state.long?.retreat?.paidAt !== state.turn ? PAYMENT : null;
    case 'crew': return !state.long?.retreat && (state.long?.chapter ?? 1) > 1 && !state.long!.hasCrew ? CREW_COST : null;
    case 'deer_fence': return hasAllFour(board) && state.long!.chapter! > 2 && !state.long!.hasDeerFence ? DEER_FENCE_COST : null;
    case 'nursery': return hasAllFour(board) && state.long!.chapter! > 2 && !state.long!.hasNursery ? NURSERY_COST : null;
    case 'raise': return state.long?.hasNursery && (move.id === RAISE_SCARCEST ? state.long.raises !== undefined : move.id !== state.long.raises && raisable(board, state).includes(move.id)) ? 0 : null;
    case 'wish': return state.long && (board.rules ?? 1) >= 7 ? NEW_WISH_COST : null;
    case 'volunteer': return !state.long?.retreat && state.volunteers < MOST_VOLUNTEERS ? VOLUNTEER_COST + state.volunteers * VOLUNTEER_COST_RISES : null;
    case 'protect': {
      const { id, protect } = setbackOf(board, state).setback;
      const isDone = isHeldByPlants(board, state.patch, id);
      return protect && !isDone && isExposed(board, state) ? (isLasting(board) ? LASTING_COST : PROTECT_COST) : null;
    }
    case 'pond': return !(state.store && profiles[board.setting.id].tide) && state.long?.wentOn && !state.long.hasPond && board.pondLife!.length > 0 ? pondCost(board) : null;
    // Where enough beavers live, they decide
    case 'build': case 'mend': case 'outlet': case 'close':
      if (state.store) return state.water !== undefined && work(state.store, move.type) ? workPrices[move.type] : null;
      return state.dam && workOn(state.dam, move.type) ? workPrices[move.type] : null;
    case 'drain':
      if (state.store) return state.water !== undefined && work(state.store, 'drain') ? DRAIN_COST : null;
      return !state.dam && state.long && !!state.water && !state.long.dry && damBuilders(board, state) < BEAVERS_DAM ? DRAIN_COST : null;
    case 'dam': {
      if (state.dam || (state.store && !profiles[board.setting.id].stream)) return null;
      if (state.water !== undefined) return state.long && state.water < POND && !state.long.dry && damBuilders(board, state) < BEAVERS_DAM ? RAISE_COST : null;
      if (!board.wetLife || !state.long) return null;
      const { damUntil, wentOn } = state.long;
      if (damUntil === undefined) return wentOn ? DAM_COST : null;
      // Beavers mend it themselves
      return damBuilders(board, state) === 0 && damUntil - state.turn <= MEND_WITHIN ? MEND_COST : null;
    }
    case 'mow_part': return state.woody && !state.long?.hasMowing ? MOW_PART_COST : null;
    case 'mow': return state.woody && state.woody >= THICKET && !state.long?.hasMowing ? MOW_COST : null;
    case 'mow_plan': return state.woody !== undefined && (state.long?.chapter ?? 1) > 1 && !state.long!.hasMowing ? MOW_PLAN_COST : null;
    case 'girdle': return canOpen(board, state) && state.opensAt === undefined ? GIRDLE_COST : null;
    case 'fell': return canOpen(board, state) ? FELL_COST : null;
    case 'gap_plan': return !!state.light && (state.long?.chapter ?? 1) > 1 && !state.long!.keepsGaps ? GAP_PLAN_COST : null;
    case 'goOn': return state.long && isOver(state) ? 0 : null;
    // What happened between two visits of a campaign. Never offered as a button
    case 'event': return state.long && isEvent(move.id) ? 0 : null;
    // Where animals come by themselves, others can be looked for even when every plant is used
    case 'swap': return state.row.length > 0 || hasMoreNearby(board, state) ? SWAP_COST : null;
    case 'end': return 0;
  }
}

export function canDo(board: Board, state: GameState, move: Move): boolean {
  if (move.type === 'add' && !hasTimeToAdd(board, state)) return false;
  const price = isOver(state) && move.type !== 'goOn' ? null : priceOf(board, state, move);
  return price !== null && price <= state.effort;
}

/**
 * What invaders take at the end of this turn. An invasive plant smothers one plant for each step it has
 * spread. A pest is on all the trees it can live on, and takes more of each the further it has spread.
 */
export function attackedNext(board: Board, state: GameState): { id: string; by: Invader; takes: number }[] {
  return board.invaders.flatMap(by => {
    const cover = state.cover[by.species.id] ?? 0;
    const here = cover > 0 ? state.patch.filter(id => by.targets.includes(id)) : [];
    return by.pest ? here.map(id => ({ id, by, takes: PEST_BITE * cover })) : here.slice(0, cover).map(id => ({ id, by, takes: BITE }));
  });
}

/** The animals in the patch that eat a pest. */
export const eatersOf = (patch: string[], { pest }: Invader): string[] => patch.filter(id => pest?.eatenBy.includes(id));

/** Pests that are here or on their way. */
const activePests = (board: Board, state: GameState) =>
  board.invaders.filter(i => i.pest && !isOver(state) && (state.cover[i.species.id] > 0 || (nextArrival(i, state.turn) ?? 0) - state.turn > 0 && (!i.every || nextArrival(i, state.turn)! - state.turn <= LONG_INVADER_EVERY)));
/** The pest that kills this plant, and the one this animal eats, if it is here or on its way */
export const pestOf = (board: Board, state: GameState, id: string) => activePests(board, state).find(i => i.targets.includes(id));
export const pestEatenBy = (board: Board, state: GameState, id: string) => activePests(board, state).find(i => i.pest!.eatenBy.includes(id));

/** The plants of which none are left after this turn's deer and invaders */
export function diesNext(board: Board, state: GameState): string[] {
  const taken = new Map<string, number>();
  for (const { id, takes } of attackedNext(board, state)) taken.set(id, (taken.get(id) ?? 0) + takes);
  for (const id of eatenNext(board, state)) taken.set(id, (taken.get(id) ?? 0) + biteOf(board));
  for (const { id } of strippedNext(board, state)) taken.set(id, (taken.get(id) ?? 0) + RUNAWAY_BITE);
  return [...taken].filter(([id, n]) => n >= countOf(board, state, id)).map(([id]) => id);
}

/** Who here would have to leave, sooner or later, without these species. */
export function dependOn(board: Board, { patch, long }: Pick<GameState, 'patch' | 'long'>, ids: string[]): string[] {
  let left = patch.filter(p => !ids.includes(p));
  for (;;) {
    const staying = left.filter(p => unmetNeeds(board, left, p, long?.boxes).length === 0);
    if (staying.length === left.length) return patch.filter(p => !ids.includes(p) && !left.includes(p));
    left = staying;
  }
}

/** How many plants keep an invasive one out. Where deer are eating, some of the young ones don't make it. */
export const nativesNeeded = (herd: number, board?: Board) => (appetiteOf(herd, board) > 0 ? 2 : 1);

/**
 * Everything that goes when this turn ends, if nothing more is done about it, and why. It plays the turn, so that it
 * can't miss anything: deer and weeds, a setback, trees that close a meadow or a gap, and the animals that depend on them.
 */
export const lossesNext = (board: Board, state: GameState): GameState['lost'] =>
  play(board, state, { type: 'end' }).lost.slice(state.lost.length);
export const lostNext = (board: Board, state: GameState): string[] => lossesNext(board, state).map(l => l.id);

/** Remove species, then every animal left without something it needs, and so on. */
function removeFrom(board: Board, state: GameState, hit: { id: string; reason: string }[]): GameState {
  const lost = [...state.lost];
  let patch = state.patch;
  const drop = (id: string, why: string, after?: string[]) => {
    lost.push({ id, reason: why, after });
    patch = patch.filter(p => p !== id);
  };
  hit.forEach(({ id, reason }) => drop(id, reason));
  for (;;) {
    const present = patch;
    const leaving = present.filter(id => unmetNeeds(board, present, id, state.long?.boxes).length > 0);
    if (leaving.length === 0) break;
    for (const id of leaving) {
      const [need] = unmetNeeds(board, present, id, state.long?.boxes);
      // Say who it depended on, or a long chain of losses looks like it came from nowhere
      const after = need.providers.filter(p => state.patch.includes(p));
      const gone = after.map(p => nameOf(board, p));
      const names = gone.length > 1 ? `${gone.slice(0, -1).join(', ')} and ${gone[gone.length - 1]}` : gone[0];
      drop(id, need.kind === 'food' ? `left: ${names} ${gone.length > 1 ? 'were' : 'was'} its last food here` : `left: it ${need.phrase} ${names}`, after);
    }
  }
  const count = Object.fromEntries(Object.entries(state.count).filter(([id]) => patch.includes(id)));
  // In a long game they may come back one day. What comes by itself never turns into a card
  const deck = state.long ? [...state.deck, ...state.patch.filter(id => !patch.includes(id) && !board.comers?.includes(id))] : state.deck;
  return { ...state, patch, lost, count, deck, fenced: state.fenced.filter(id => patch.includes(id)) };
}

/**
 * Play a saved list of moves again. Null when one no longer works, which happens when the
 * species data changed since the game was saved.
 */
export function replay(board: Board, moves: Move[]): GameState | null {
  let state = startGame(board);
  for (const move of moves) {
    const next = play(board, state, move);
    if (next === state) return null;
    state = next;
  }
  return state;
}

/** The next cards from the pile, reaching further down when needed so that the row offers a real choice. */
function drawCards(board: Board, state: GameState, kept: string[], pile: string[], count: number): string[] {
  const playable = (id: string) => canLive(board, state, id);
  const drawn: string[] = [];
  const near = nearbyOf(board, state);
  const isWanted = (id: string) => near.some(animal => unmetNeeds(board, state.patch, animal).some(n => n.providers.includes(id)));
  if (board.animalsCome) {
    pile = pile.filter(id => !board.needs.has(id));
    // One of the plants on offer always helps an animal nearby
    const wanted = count > 0 && !kept.some(isWanted) ? pile.find(isWanted) : undefined;
    if (wanted) drawn.push(wanted);
  }
  // Since rules 9, only one card at a time may be for ground this is not, or the row can fill with them
  const suits = (id: string) => groundNote(board, state, id) === null;
  // Since rules 15 a plant is always among the cards while there are any: only plants let new animals in and keep them fed
  const isPlant = (id: string) => !board.needs.has(id);
  const isTall = (id: string) => (state.light !== undefined ? board.speciesById.get(id)!.form === 'tree' : isWoody(board.speciesById.get(id)!));
  const limitsTall = state.woody !== undefined || state.light !== undefined;
  const isSince15 = !!state.long && (board.rules ?? 1) >= 15 && !board.animalsCome;
  // One plant from a nursery at a time, as soon as it can grow
  if (board.stock && drawn.length < count && ![...kept, ...drawn].some(id => board.stock!.includes(id))) {
    const ready = pile.find(id => board.stock!.includes(id) && !drawn.includes(id) && suits(id) && playable(id));
    if (ready) drawn.push(ready);
  }
  if (isSince15 && drawn.length < count && ![...kept, ...drawn].some(isPlant)) {
    const plants = pile.filter(isPlant);
    const fitting = plants.filter(suits);
    // On a field what grows with the grass comes first
    const plant = (limitsTall ? fitting.find(id => !isTall(id)) : undefined) ?? fitting[0] ?? plants[0];
    if (plant) drawn.push(plant);
  }
  while (drawn.length < count) {
    const all = pile.filter(id => !drawn.includes(id));
    if (all.length === 0) break;
    let left = all;
    if (isLasting(board) && [...kept, ...drawn].some(id => !suits(id)) && left.some(suits)) left = left.filter(suits);
    if (isSince15 && limitsTall && [...kept, ...drawn].filter(isTall).length >= MOST_WOODY && left.some(id => !isTall(id))) left = left.filter(id => !isTall(id));
    const missing = MIN_CHOICES - [...kept, ...drawn].filter(playable).length;
    // A real choice comes before the ground
    const reach = missing >= count - drawn.length ? left.find(playable) ?? all.find(playable) : undefined;
    drawn.push(reach ?? left[0]);
  }
  // On a phone only the first cards are in view, so start with those that can be added
  return drawn.sort((a, b) => Number(playable(b)) - Number(playable(a)));
}

/** In a long game, the card that makes way for a new one if this turn ends with none added. Never the one wished for, or one that answers a problem */
export function movesOnNext(board: Board, state: GameState): string | null {
  if (!state.long || (board.rules ?? 1) < 2 || state.long.hasAdded || state.deck.length === 0) return null;
  const { wish } = state.long;
  const answers = answersFor(board, state).flat();
  const free = state.row.filter(id => (wish.kind !== 'bring' || id !== wish.id) && !(answers.includes(id) && canLive(board, state, id)));
  // One that does not like the ground makes way before one that does. Not since rules 15: that was the same place
  // each turn, often the plant's, and the rest of the row stayed for good. Now the one there longest goes
  return (isLasting(board) && board.rules! < 15 ? free.find(id => groundNote(board, state, id) !== null) : undefined) ?? free[0] ?? null;
}

/** Without this, a row of cards nobody wants would stay the same for good */
function moveOn(board: Board, before: GameState, state: GameState): GameState {
  const gone = movesOnNext(board, before);
  if (!gone) return state;
  const kept = state.row.filter(id => id !== gone);
  const [card] = drawCards(board, state, kept, state.deck, 1);
  if (!card) return state;
  return { ...state, row: [...kept, card], deck: [...state.deck.filter(id => id !== card), gone] };
}

/** Species that a change of the land brings are on offer at once. The cards that were there go under the pile */
function dealAtOnce(board: Board, state: GameState, coming: string[]): GameState {
  if (coming.length === 0) return state;
  const pile = [...coming, ...state.deck, ...state.row];
  const row = drawCards(board, state, [], pile, ROW_SIZE);
  return gather(board, { ...state, row, deck: pile.filter(id => !row.includes(id)) }, []);
}

/** Deals into empty places. A long game can use up the pile, and species lost after that go back into it. */
function refillRow(board: Board, state: GameState): GameState {
  if (!board.isLong || state.row.length >= ROW_SIZE) return state;
  const drawn = drawCards(board, state, state.row, state.deck, ROW_SIZE - state.row.length);
  return drawn.length === 0 ? state : { ...state, row: [...state.row, ...drawn], deck: state.deck.filter(id => !drawn.includes(id)) };
}

export function play(board: Board, state: GameState, move: Move): GameState {
  const next = playMove(board, state, move);
  if (next === state || !hasAllFour(board) || move.type === 'end' || move.type === 'goOn' || move.type === 'event') return next;
  // This helps other places, not this one
  if (move.type === 'share' || move.type === 'open' || move.type === 'ladder' || move.type === 'corridor') return next;
  // Trained volunteers would have pulled it out themselves
  if (move.type === 'pull' && state.long!.hasCrew && isSince14(board)) return next;
  return { ...next, long: { ...next.long!, lastHelp: state.turn + 1 } };
}

function playMove(board: Board, state: GameState, move: Move): GameState {
  if (!canDo(board, state, move)) return state;
  if (move.type === 'goOn') {
    const next: GameState = { ...state, news: [], long: { ...state.long!, wentOn: true } };
    if (!board.chapters) return next;
    const chapter = state.long!.chapter! + 1;
    next.long = { ...next.long!, chapter, began: state.turn, isDone: false, weatheredBefore: state.long!.weathered, speciesBefore: state.patch.length };
    return keepWishNear(board, dealAtOnce(board, next, board.chapters[chapter - 1].brings));
  }
  if (move.type === 'event') return playEvent(board, state, move.id as EventId);
  if (move.type === 'end') {
    const next = refillRow(board, moveOn(board, state, endTurn(board, state)));
    if (board.isSlow) next.long = { ...next.long!, added: 0 };
    return keepWishNear(board, next.long?.hasAdded ? { ...next, long: { ...next.long, hasAdded: false } } : next);
  }
  const next: GameState = { ...state, news: [], effort: state.effort - priceOf(board, state, move)! };
  switch (move.type) {
    case 'add': {
      next.patch = [...state.patch, move.id];
      if (state.long) next.long = { ...state.long, hasAdded: true, ...(board.isSlow && { added: (state.long.added ?? 0) + 1 }) };
      // Set before the next card is drawn, as that looks for one that can live on what is grown
      if (board.isSlow && isPlant(board.speciesById.get(move.id)!)) next.growing = { ...state.growing, [move.id]: state.turn + growsFor(board.speciesById.get(move.id)!) };
      next.count = { ...state.count, [move.id]: Math.min(board.stock?.includes(move.id) ? STOCK_PLANTS : board.needs.has(move.id) ? NEW_ANIMALS : NEW_PLANTS, mostOf(board, state, move.id)) };
      if (isPlant(board.speciesById.get(move.id)!)) {
        next.regrowing = Object.fromEntries(Object.entries(state.regrowing).map(([id, r]) => [id, { ...r, planted: r.planted + 1 }]));
      }
      // The new card takes the place of the old one, so the rest of the row stays put.
      const kept = state.row.filter(id => id !== move.id);
      const [card] = drawCards(board, next, kept, state.deck, 1);
      next.row = state.row.flatMap(id => (id !== move.id ? [id] : card ? [card] : []));
      next.deck = state.deck.filter(id => id !== card);
      break;
    }
    case 'swap': {
      // Where animals come by themselves, others come near as well
      const near = nearbyOf(board, state);
      const pile = [...state.deck.filter(id => !near.includes(id)), ...state.row, ...near];
      next.row = drawCards(board, { ...next, deck: pile }, [], pile, ROW_SIZE);
      next.deck = pile.filter(id => !next.row.includes(id));
      return keepWishNear(board, gather(board, next, []));
    }
    case 'stepBack': {
      const retreat = payment(state.long?.retreat, state.turn);
      next.long = { ...state.long!, retreat, hasCrew: false };
      if (retreat.paid % 3 === 0 && state.volunteers > 1) next.volunteers--;
      break;
    }
    case 'pull':
      if (state.long?.retreat) next.long = { ...state.long, retreat: { ...state.long.retreat, pulledAt: state.turn } };
      next.cover = Object.fromEntries(Object.entries(state.cover).filter(([id]) => id !== move.id));
      next.regrowing = { ...state.regrowing, [move.id]: { back: state.turn + REGROWS_AFTER, planted: 0 } };
      break;
    case 'box': next.long = { ...state.long!, boxes: [...(state.long!.boxes ?? []), move.id] }; break;
    case 'fence': next.fenced = [...state.fenced, move.id]; break;
    case 'seed': next.long = { ...state.long!, seeds: [...(state.long!.seeds ?? []), move.id] }; break;
    case 'cull':
      next.herd = Math.max(0, state.herd - CULL_SIZE);
      next.culls = state.culls + 1;
      break;
    case 'wall': next.wallUntil = state.turn + WALL_TURNS; break;
    case 'hunt':
      next.isHunted = true;
      next.culls = state.culls + 1;
      break;
    case 'volunteer': next.volunteers = state.volunteers + 1; break;
    case 'protect':
      next.isProtected = true;
      if (state.long && isLasting(board)) next.long = { ...state.long, protected: [...(state.long.protected ?? []), setbackOf(board, state).setback.id] };
      break;
    case 'crew': next.long = { ...state.long!, hasCrew: true }; break;
    case 'deer_fence': next.long = { ...state.long!, hasDeerFence: true }; break;
    case 'share': next.long = { ...state.long!, isShared: true }; break;
    case 'open': next.long = { ...state.long!, opened: [...(state.long!.opened ?? []), move.id] }; break;
    case 'ladder': next.long = { ...state.long!, ladders: [...(state.long!.ladders ?? []), move.id] }; break;
    case 'corridor': next.long = { ...state.long!, joined: [...(state.long!.joined ?? []), move.id] }; break;
    case 'nursery': next.long = { ...state.long!, hasNursery: true }; break;
    case 'raise': next.long = { ...state.long!, raises: move.id === RAISE_SCARCEST ? undefined : move.id }; break;
    case 'wish': {
      const skipped = (state.long!.skipped ?? 0) + 1;
      next.long = { ...state.long!, skipped, wish: nextWish(board, state, state.long!.wishes + skipped) };
      break;
    }
    case 'mow_part': return keepWishNear(board, setWoody(board, next, state.woody! - 1));
    case 'mow': {
      const count = { ...state.count };
      for (const id of hurtByMowing(board, state)) count[id] = Math.ceil(countOf(board, state, id) / 2);
      return keepWishNear(board, setWoody(board, { ...next, count }, OPEN));
    }
    case 'mow_plan': next.long = { ...state.long!, hasMowing: true }; break;
    case 'girdle': {
      const tree = treeToCut(board, state)!;
      next.count = { ...state.count, [tree]: countOf(board, state, tree) - TREES_CUT };
      next.opensAt = state.turn + GIRDLED_FALLS_AFTER;
      break;
    }
    case 'fell': {
      const tree = treeToCut(board, state)!;
      const count = { ...state.count, [tree]: countOf(board, state, tree) - TREES_CUT };
      return keepWishNear(board, setLight(board, { ...next, count, opened: state.turn }, state.light! + 1));
    }
    case 'gap_plan': next.long = { ...state.long!, keepsGaps: true }; break;
    case 'build': case 'mend': case 'outlet': case 'close':
      if (state.store) return { ...next, store: work(state.store, move.type)! };
      return { ...next, dam: workOn(state.dam!, move.type)! };
    case 'drain':
      if (state.store) return { ...next, store: work(state.store, 'drain')! };
      return keepWishNear(board, setWater(board, next, state.water! - 1));
    case 'dam': {
      if (state.water !== undefined) return keepWishNear(board, setWater(board, next, state.water + 1));
      const isNew = !state.long!.wetDealt;
      next.long = { ...state.long!, damUntil: state.turn + DAM_HOLDS, wetDealt: true };
      return keepWishNear(board, isNew ? dealAtOnce(board, next, board.wetLife!) : next);
    }
    case 'pond': {
      next.long = { ...state.long!, hasPond: true };
      return keepWishNear(board, dealAtOnce(board, next, board.pondLife!));
    }
  }
  return keepWishNear(board, next);
}

/** A field cut all at once leaves nowhere to hide: insects, what nests in the grass, and what was growing tall lose half */
export const hurtByMowing = (board: Board, state: Pick<GameState, 'patch' | 'count'>): string[] => state.patch.filter(id => {
  const species = board.speciesById.get(id)!;
  return countOf(board, state, id) > 1 && (isWoody(species) || (board.needs.has(id) && (id.startsWith('insect_') || isOpenLife(species))));
});
/** What has no place here with this much woody growth */
export const leftShaded = (board: Board, state: Pick<GameState, 'patch'>, woody: number) => state.patch.filter(id => growthFit(board.speciesById.get(id)!, woody) === 'none');
/** How many here eat the seedlings of trees */
export const seedlingEaters = (board: Board, state: Pick<GameState, 'patch' | 'count'>): number =>
  state.patch.filter(id => board.speciesById.get(id)!.eats_seedlings).reduce((sum, id) => sum + countOf(board, state, id), 0);

/** Shrubs and trees close in, or are cut back */
function setWoody(board: Board, state: GameState, woody: number): GameState {
  const next = { ...removeFrom(board, state, leftShaded(board, state, woody).map(id => ({ id, reason: 'could not stay when trees took over the meadow' }))), woody };
  const isHome = (id: string) => isAtHome(board, next, id);
  return keepChoice(board, { ...next, deck: [...next.deck.filter(isHome), ...next.deck.filter(id => !isHome(id))] });
}

const closesEvery = (board: Board) => (board.isCalm ? DAILY_CLOSES_EVERY : CLOSES_EVERY);
/** The turn after which the field closes in a step more, or null when it stays as it is */
export function closesNext(board: Board, state: GameState): number | null {
  if (state.woody === undefined || state.woody === YOUNG_WOODS || (state.long?.hasMowing && state.woody > OPEN)) return null;
  const every = closesEvery(board) * (isHeldByVoles(board, state) ? 2 : 1);
  return every * (Math.floor(state.turn / every) + 1);
}
/** Voles eat seedlings under standing grass. What has grown into a thicket is beyond them */
export const isHeldByVoles = (board: Board, state: GameState) => state.woody !== undefined && state.woody < THICKET && seedlingEaters(board, state) >= VOLES_HOLD;

/** The end of a turn on an old field */
function closeIn(board: Board, before: GameState, state: GameState): GameState {
  if (before.long?.hasMowing && before.woody! > 1 && state.turn % CLOSES_EVERY === 0) {
    const woody = before.woody! - 1;
    return { ...setWoody(board, state, woody), news: [...state.news, `${HELPERS_DID.mow_plan}. This is now a ${GROWTH[woody].name.toLowerCase()}.`] };
  }
  if (closesNext(board, before) === state.turn) {
    const woody = before.woody! + 1;
    return { ...setWoody(board, state, woody), news: [...state.news, `Shrubs and trees closed in. This is now ${woody === YOUNG_WOODS ? '' : 'a '}${GROWTH[woody].name.toLowerCase()}.`] };
  }
  return state.turn % closesEvery(board) === 0 && isHeldByVoles(board, before) && !before.long?.hasMowing
    ? { ...state, news: [...state.news, 'Your voles ate the seedlings of trees, so the meadow stayed open.'] } : state;
}

/** The kind of tree that is taken out: of those with trees to spare, the one with the fewest links here */
export function treeToCut(board: Board, state: Pick<GameState, 'patch' | 'count'>): string | null {
  const spare = state.patch.filter(id => board.speciesById.get(id)!.form === 'tree' && countOf(board, state, id) > TREES_CUT + 1);
  const links = new Map(spare.map(id => [id, linksOf(board, state.patch, id).length]));
  return spare.reduce<string | null>((least, id) => (least === null || links.get(id)! < links.get(least)! ? id : least), null);
}
const canOpen = (board: Board, state: GameState) =>
  state.light !== undefined && state.light + Number(state.opensAt !== undefined) < GAPS && treeToCut(board, state) !== null;
/** What has no place here with this much light */
export const leftInShade = (board: Board, state: Pick<GameState, 'patch'>, light: number) => state.patch.filter(id => lightFit(board.speciesById.get(id)!, light) === 'none');

/** More or less light reaches the floor. What is at home in it is next in the pile */
function setLight(board: Board, state: GameState, light: number): GameState {
  const next = { ...removeFrom(board, state, leftInShade(board, state, light).map(id => ({ id, reason: 'could not live in the shade when the gap closed' }))), light };
  const isHome = (id: string) => isAtHome(board, next, id);
  return keepChoice(board, { ...next, deck: [...next.deck.filter(isHome), ...next.deck.filter(id => !isHome(id))] });
}
/** The turn after which the crowns close a step, or null when it is as dark as it gets, or kept open */
export const crownsCloseNext = (state: GameState): number | null => (!state.light || state.long?.keepsGaps ? null : state.opened! + CROWNS_CLOSE_AFTER);

/** The end of a turn in shady woods */
function lightTurn(board: Board, before: GameState, state: GameState): GameState {
  let next = state;
  if (state.opensAt === state.turn) {
    const light = Math.min(GAPS, state.light! + 1);
    // Its holes are homes for whatever nests in them
    const boxes = [...new Set([...(state.long?.boxes ?? []), ...(board.takesBox ?? [])])];
    next = { ...setLight(board, { ...state, ...(state.long && { long: { ...state.long, boxes } }) }, light), opensAt: undefined, opened: state.turn };
    next.news = [...next.news, `The tree you killed has lost its leaves. This is now ${LIGHT[light].name.toLowerCase()}, and its holes are homes for birds.`];
  } else if (crownsCloseNext(before) === state.turn) {
    const light = state.light! - 1;
    next = { ...setLight(board, state, light), opened: state.turn };
    next.news = [...next.news, `The crowns closed over the gap. This is now ${LIGHT[light].name.toLowerCase()}.`];
  }
  return next;
}
/** Plants of the floor that are here: all but trees */
export const floorPlants = (board: Board, patch: string[]): string[] => patch.filter(id => isFloorPlant(board.speciesById.get(id)!));

/** The water rises or falls. What can't live here any more goes, and what is at home now is next in the pile */
function setWater(board: Board, state: GameState, water: number): GameState {
  const next = { ...removeFrom(board, state, leftDry(board, state, water).map(id => ({ id, reason: 'could not stay when the water went' }))), water };
  const isHome = (id: string) => isAtHome(board, next, id);
  const sorted = { ...next, deck: [...next.deck.filter(isHome), ...next.deck.filter(id => !isHome(id))] };
  return isLasting(board) ? keepChoice(board, sorted) : sorted;
}

/** New water can leave the row with little to add: cards that can't be added then make way at once */
function keepChoice(board: Board, state: GameState): GameState {
  let { row, deck } = state;
  const canAddNow = (id: string) => canLive(board, state, id);
  // Animals are no cards where they come by themselves. Before rules 14 a change of water could make them one
  const plantsOnly = board.animalsCome && isSince14(board);
  while (row.filter(canAddNow).length < MIN_CHOICES) {
    const card = deck.find(id => canAddNow(id) && !(plantsOnly && board.needs.has(id)));
    const gone = row.find(id => !canAddNow(id));
    if (!card || !gone) break;
    row = row.map(id => (id === gone ? card : id));
    deck = [...deck.filter(id => id !== card), gone];
  }
  return { ...state, row, deck };
}
/** A dry year goes on, or the rain that ends it fills the pond again */
function dryTurn(board: Board, state: GameState): GameState {
  const long = state.long!;
  const { until, water, lost } = long.dry!;
  const passed = DRY_LASTS - (until - state.turn);
  let next = state;
  if (passed <= DRY_LASTS && passed % DRY_FALLS_EVERY === 0 && next.water! > MEADOW) {
    if (damBuilders(board, next) >= BEAVERS_DAM) next = { ...next, news: [...next.news, 'Your beavers held the water back through the drought.'] };
    else next = { ...setWater(board, next, next.water! - 1), news: [...next.news, `The water fell. ${waterNews(next.water!, next.water! - 1)}`] };
  }
  if (next.turn < until) return next;
  if (next.turn === until) {
    const held = !next.lost.slice(lost).some(l => board.needs.has(l.id));
    return { ...next, long: { ...next.long!, weathered: long.weathered + Number(held) }, news: [...next.news, held ? 'It rained at last. The dry year cost you no animal.' : 'It rained at last, and plants grow again.'] };
  }
  if (next.water! < water && (next.turn - until) % DRY_REFILLS_EVERY === 0) {
    next = { ...setWater(board, next, next.water! + 1), news: [...next.news, `Rain filled the pond. ${waterNews(next.water!, next.water! + 1)}`] };
  }
  return next.water! >= water ? { ...next, long: { ...next.long!, dry: undefined } } : next;
}
const waterNews = (from: number, to: number) => `Your ${WATER[from].name.toLowerCase()} is now a ${WATER[to].name.toLowerCase()}.`;

/** What the land does once the player is done: deer eat, invaders spread, and what is coming comes. */
/** How the reason begins for an animal at risk that a setback drove out */
export const LEFT_FIRST = 'left first when';

/** A setback is hardest on animals that lack their usual food or home */
function driveOut(board: Board, state: GameState, setback: Setback): GameState {
  return removeFrom(board, state, firstToLeave(board, state, setback).map(id => {
    const isFood = risksOf(board, state, id).some(n => n.kind === 'food');
    return { id, reason: `${LEFT_FIRST} ${setback.name} came: it had ${isFood ? 'only one kind of food' : 'none of its usual homes'}` };
  }));
}

// The chapter clock advances when a spell begins. Look back one interval while it runs.
export function forecastWater(board: Board, state: GameState) {
  if (!state.store) return;
  const p = profiles[board.setting.id];
  const strikes = state.long!.strikes;
  const due = strikes === state.turn + 1 ? strikes : strikes - LONG_SETBACK_EVERY;
  const offset = state.turn + 1 - due;
  const event = due < board.setbackStrikes || offset < 0 ? '' : scheduledSetback(board, due).id;
  const droughtTurns = p.capacity - (board.animalsCome ? 1 : 0);
  const sky = skyAt(board.seed, state.turn, event, offset, droughtTurns);
  const sheltered = event === 'drought' && (state.isProtected && !offset || state.long?.protected?.includes('drought')
    || isWet(state) || isHeldByPlants(board, state.patch, 'drought'));
  return waterStep(p, state.store, {
    sky, flood: event === 'flood' && !offset, sheltered: !!sheltered && !offset,
    builders: damBuilders(board, state) >= BEAVERS_DAM,
    bankDam: !!p.stream && (state.long?.damUntil ?? 0) > state.turn + 1,
    dug: state.long?.hasPond,
  });
}

function endTurn(board: Board, state: GameState): GameState {
  let next: GameState = { ...state, news: [], turn: state.turn + 1, effort: state.effort + incomeOf(board, state) };
  if (state.growing) {
    const [grown, growing] = [true, false].map(isGrown => Object.entries(state.growing!).filter(([id, at]) => at <= next.turn === isGrown && state.patch.includes(id)));
    next.growing = Object.fromEntries(growing);
    if (grown.length > 0) next.news = [`${listNames(board, grown.map(([id]) => id))} ${grown.length === 1 ? 'is' : 'are'} grown, and can feed others now.`];
  }
  const attacked = attackedNext(board, state);
  const eaten = eatenNext(board, state);
  const dies = diesNext(board, state);
  const bites = [
    ...attacked.map(({ id, by, takes }) => {
      const verb = by.pest ? 'killed' : 'smothered';
      return { id, takes, verb: `${nameOf(board, by.species.id)} ${verb}`, gone: `was ${verb} by ${nameOf(board, by.species.id)}` };
    }),
    ...eaten.map(id => ({ id, takes: biteOf(board), verb: 'Deer ate', gone: 'was eaten by deer' })),
    ...strippedNext(board, state).map(({ id, by }) => ({ id, takes: RUNAWAY_BITE, verb: `${nameOf(board, by)}, with nothing to hunt it, stripped`, gone: `was stripped by ${nameOf(board, by)}, which nothing here hunts` })),
  ];
  const count = { ...state.count };
  for (const { id, verb, takes } of bites) {
    const left = countOf(board, { count }, id) - takes;
    count[id] = Math.max(0, left);
    if (!dies.includes(id)) next.news = [...next.news, `${verb} ${takes} of your ${nameOf(board, id)}, ${left} left.`];
  }
  next.count = count;
  next = removeFrom(board, next, dies.map(id => ({ id, reason: bites.find(b => b.id === id)!.gone })));

  const flow = forecastWater(board, state);
  if (flow) next.store = flow.next;
  next = raise(board, feed(board, breed(board, next)));

  // Light helps weeds too. Pests are counted below
  const spreads = state.light === GAPS ? 2 : 1;
  next.cover = Object.fromEntries(Object.entries(state.cover).map(([id, c]) => [id, Math.min(MOST_COVER, c + spreads)]));
  for (const invader of board.invaders.filter(i => i.pest && state.cover[i.species.id] > 0)) {
    const { species, targets } = invader;
    const eaters = eatersOf(state.patch, invader);
    const isStarving = !next.patch.some(id => targets.includes(id));
    // What eats some pests only holds them back: they wait a turn longer for each kind, and never leave while a tree is left
    const change = isStarving ? -1 - (invader.pest!.onlySlowed ? 0 : eaters.length)
      : invader.pest!.onlySlowed ? Number(next.turn % (eaters.length + 1) === 0) : 1 - eaters.length;
    const spread = Math.min(MOST_COVER, state.cover[species.id] + change);
    if (spread > 0) {
      next.cover[species.id] = spread;
      continue;
    }
    delete next.cover[species.id];
    next.news = [...next.news, isStarving
      ? `${nameOf(board, species.id)} died out, with no tree left to live on.`
      : `${eaters.map(id => nameOf(board, id)).join(' and ')} ate the last of ${nameOf(board, species.id)}.`];
  }
  // They go once it has been here for a turn, so a new one still does some harm
  const pulled = state.long?.hasCrew ? board.invaders.find(i => !i.pest && state.cover[i.species.id] > 0)?.species.id : undefined;
  if (pulled) {
    delete next.cover[pulled];
    next.news = [...next.news, `${HELPERS_DID.crew} ${nameOf(board, pulled)}.`];
  }
  for (const invader of board.invaders) {
    const { species, pest, targets } = invader;
    if (next.cover[species.id] > 0) continue;
    if (state.long?.retreat && !pest) {
      if (weedDue(board, state) !== invader) continue;
      if (holdsWeeds(board.seed, state.turn, resistance(board, state).strength)) {
        next.news = [...next.news, 'Plant cover kept out ' + nameOf(board, species.id) + '.'];
        continue;
      }
    } else if (nextArrival(invader, state.turn) !== next.turn) continue;
    if (pest && !next.patch.some(id => targets.includes(id))) {
      next.news = [...next.news, `${nameOf(board, species.id)} came by, and found no tree to live on.`];
      continue;
    }
    next.cover[species.id] = 1;
    next.news = [...next.news, `${nameOf(board, species.id)} has invaded your patch.`];
  }
  next.regrowing = pulled ? { [pulled]: { back: next.turn + REGROWS_AFTER, planted: 0 } } : {};
  // Since rules 9: with every plant already in, those there fill the gap, or a pulled one would return for good
  const nothingToPlant = isLasting(board) && ![...state.row, ...state.deck].some(id => isPlant(board.speciesById.get(id)!) && canLive(board, state, id));
  for (const [id, growth] of Object.entries(state.regrowing)) {
    if (growth.planted >= nativesNeeded(state.herd, board) || nothingToPlant) {
      next.news = [...next.news, `Native plants took the place of ${nameOf(board, id)}, so it won't be back.`];
    } else if (next.turn >= growth.back) {
      next.cover[id] = 1;
      next.news = [...next.news, `${nameOf(board, id)} grew back, because too little was planted in its place.`];
    } else {
      next.regrowing[id] = growth;
    }
  }
  growHerd(board, state, next, () => hasFawnHunter(board, next.patch));
  if (isWalled(state) && !isWalled(next)) next.news = [...next.news, 'The brush wall has rotted away.'];

  const { setback, strikes } = setbackOf(board, state);
  if (next.turn === strikes && setback.id === 'flood' && !next.isProtected && hasLivingBank(board, next.patch)) {
    next.news = [...next.news, 'The roots of your living bank held, so the flood washed nothing away.'];
  }
  if (next.turn === strikes && setback.id !== 'flood' && !next.isProtected && isHeldByPlants(board, next.patch, setback.id)) {
    next.news = [...next.news, setback.id === 'drought' ? 'Your hedges kept rain in the soil, so the drought did no harm.' : 'Your hedges held back the soil, so the stream stayed clear.'];
  }
  const weatherCheck = next.turn === strikes && state.dam && setback.id === 'dam_break';
  const waterEvent = flow && ['dam_break', 'dry_year', 'drought', 'flood'].includes(setback.id);
  if (next.turn === strikes && waterEvent) {
    if (setback.id === 'flood' && flow.spill >= 2 && !next.isProtected && !hasLivingBank(board, next.patch)) {
      next = driveOut(board, next, setback);
      next = removeFrom(board, next, plantsAtRisk(board, next.patch, setback).map(id => ({ id, reason: setback.took })));
    }
  } else if (next.turn === strikes && setback.id === 'dry_year') {
    next = driveOut(board, next, setback);
    const dry = { until: next.turn + DRY_LASTS, water: next.water!, lost: next.lost.length };
    next = { ...next, long: { ...next.long!, dry }, news: [...next.news, `A dry year begins. For ${DRY_LASTS} turns only plants that stand in water grow.`] };
  } else if (next.turn === strikes && next.isProtected) {
    next.news = [...next.news, `${setback.name} came, and did no harm.`];
  } else if (next.turn === strikes && !weatherCheck) {
    const animals = (patch: string[]) => patch.filter(id => board.needs.has(id)).length;
    // Animals at risk go first and are not held against the patch, or taking a chance on one could stall a chapter
    next = driveOut(board, next, setback);
    const before = animals(next.patch);
    next = removeFrom(board, next, plantsAtRisk(board, next.patch, setback).map(id => ({ id, reason: setback.took })));
    const sick = setback.id === 'blight' && isMixed(board, next.patch) ? mostUsedPlant(board, next.patch) : null;
    if (sick) {
      next = { ...next, count: { ...next.count, [sick]: Math.ceil(countOf(board, next, sick) / 2) }, news: [...next.news, `Your mix of plants slowed the blight. It took only half of your ${nameOf(board, sick)}.`] };
    }
    if (before > 0 && animals(next.patch) === before) {
      next = { ...next, held: true };
    } else if (before > 0) {
      next = { ...next, news: [...next.news, `${setback.name} came and an animal had to leave${state.long ? '' : `, so there is no ${HELD_BONUS}-point bonus`}.`] };
    }
    if (setback.id === 'dam_break' && setback.protect) {
      const water = afterBreak(state.water!);
      next = { ...setWater(board, next, water), news: [...next.news, `The dam gave way. ${waterNews(state.water!, water)}`] };
    }
  }
  if (state.long?.dry) next = dryTurn(board, next);
  if (flow) {
    const { stored, empty, hollow } = flow.next;
    if (state.water !== undefined && state.water !== Math.min(POND, stored)) next = setWater(board, next, Math.min(POND, stored));
    if (!hollow && state.store!.hollow) {
      next = removeFrom(board, next, next.patch.filter(id => board.pondLife?.includes(id)).map(id => ({ id, reason: 'the hollow dried out' })));
    }
    if (empty === 1) next.news.push('Soil empty. Growth slows. Another empty turn threatens wet plants.');
    if (empty === 2 && !isWet(state) && !state.long?.protected?.includes('drought') && !(state.isProtected && setback.id === 'drought')) {
      next = removeFrom(board, next, plantsAtRisk(board, next.patch, SETBACKS.drought)
        .filter(id => !hollow || !board.pondLife?.includes(id)).map(id => ({ id, reason: SETBACKS.drought.took })));
    }
    if (waterEvent && next.turn === strikes) next.held = state.patch.some(id => board.needs.has(id)) &&
      !next.lost.slice(state.lost.length).some(loss => board.needs.has(loss.id));
  } else if (state.dam) {
    const forecast = pondTurn(board.seed, state.turn, state.water!, state.dam, damBuilders(board, state) >= BEAVERS_DAM);
    if (forecast.level !== next.water) next = setWater(board, next, forecast.level);
    next.dam = forecast.dam;
    next.news = [...next.news, forecast.now + ' · ' + forecast.result];
    if (weatherCheck) {
      next.held = state.patch.some(id => board.needs.has(id)) &&
        !next.lost.slice(state.lost.length).some(loss => board.needs.has(loss.id));
    }
  } else if (next.water !== undefined && next.water < POND && !isDry(next) && next.turn % BEAVERS_RAISE_EVERY === 0 && damBuilders(board, next) >= BEAVERS_DAM) {
    next = { ...setWater(board, next, next.water + 1), news: [...next.news, `Your beavers raised their dam. ${waterNews(next.water, next.water + 1)}`] };
  }
  if (state.woody !== undefined) next = closeIn(board, state, next);
  if (state.light !== undefined) next = lightTurn(board, state, next);
  if (board.comers) next = arrive(board, next);
  if (board.animalsCome) next = settle(board, next);
  next.mostDeer = Math.max(state.mostDeer, next.herd);
  if (state.long) return longTurn(board, state, next);
  return isOver(next) ? { ...next, wished: wishOf(board, next)?.met ?? false } : next;
}

/** The species it takes to end the first chapter. Where the water moves, only what can live here now counts */
export const standsAtNow = (board: Board, state: Ground): number | undefined =>
  (board.standsAt === undefined || state.water === undefined ? board.standsAt
    : Math.ceil([...board.start, ...board.deck].filter(id => hasGround(board, state, id)).length * STANDS_WITH));

/** What a long game keeps track of: a setback may be followed by the next, and a wish too */
function longTurn(board: Board, before: GameState, after: GameState): GameState {
  // What the turn itself changed, such as a dry year
  const long = { ...after.long! };
  const next: GameState = { ...after, held: false, long };
  if (long.retreat) {
    const weeds = board.invaders.some(i => !i.pest && after.cover[i.species.id] > 0);
    long.retreat = afterCare(long.retreat, before.turn, weeds || after.lost.length > before.lost.length);
  }
  if (after.lost.length > before.lost.length) long.lastLoss = after.turn;
  if (after.turn === long.strikes) {
    if (after.held) {
      long.weathered += 1;
      next.news = [...next.news, `Your patch held against the ${setbackOf(board, before).setback.name.toLowerCase()}.`];
    }
    long.strikes += LONG_SETBACK_EVERY;
    // What was built against it still stands
    next.isProtected = !!long.protected?.includes(setbackOf(board, next).setback.id);
  }
  const wish = wishOf(board, next)!;
  if (wish.met) {
    next.news = [...next.news, `Your wish came true: ${wish.text}. It brings ${LONG_WISH_EFFORT} effort, and a new wish.`];
    next.effort += LONG_WISH_EFFORT;
    long.wishes += 1;
    long.wish = nextWish(board, next, long.wishes + (long.skipped ?? 0));
  }
  if (next.store && next.water !== undefined) {
    const damage = (long.strikes === next.turn + 1 && setbackOf(board, next).setback.id === 'dam_break') || weather(board.seed, next.turn).wear;
    next.store = prepareDam(next.store, next.turn, damage, damBuilders(board, next) >= BEAVERS_DAM);
  }
  if (board.wetLife && (!next.store || profiles[board.setting.id].stream)) {
    const beavers = damBuilders(board, next);
    if (beavers > 0 && (long.damUntil !== undefined || beavers >= BEAVERS_DAM)) {
      if (long.damUntil === undefined) next.news = [...next.news, 'Beavers dammed the creek, and the ground is getting wet.'];
      long.damUntil = next.turn + DAM_HOLDS;
      // The player did not choose this moment, so the cards on offer stay
      if (!long.wetDealt) {
        const near = nearbyOf(board, next);
        next.deck = [...near, ...board.wetLife, ...next.deck.filter(id => !near.includes(id))];
      }
      long.wetDealt = true;
    } else if (long.damUntil !== undefined && isLasting(board) && !next.store) {
      long.damUntil = next.turn + DAM_HOLDS;
    } else if (long.damUntil !== undefined && next.turn >= long.damUntil) {
      delete long.damUntil;
      next.news = [...next.news, 'The dam washed out, and the ground is drying.'];
    }
  }
  if (Object.keys(next.cover).length > 0) long.lastInvader = next.turn;
  if ((next.woody ?? 0) >= THICKET) long.lastThicket = next.turn;
  if (next.light !== undefined && next.light < DAPPLED) long.lastShade = next.turn;
  const goals = goalsNow(board, next);
  if (goals.length > 0 && goals.every(g => g.met)) {
    long.isDone = true;
    long.stood ??= next.turn;
    next.news = [...next.news, `Chapter ${long.chapter} is complete: ${board.chapters![long.chapter! - 1].name}.`];
  }
  const standsAt = standsAtNow(board, next);
  if (standsAt && !long.stood && next.patch.length >= standsAt && next.turn - long.lastLoss >= STANDS_AFTER) {
    long.stood = next.turn;
    next.news = [...next.news, 'Your patch stands on its own.'];
  }
  return next;
}

export interface Goal {
  best: number;
  /** How that best game ended */
  end: GameState;
  stars: number[];
}

/** The plants in danger, and from what. See lostNext for what happens to the animals. */
export function dangersOf(board: Board, state: GameState): Map<string, { icon: string; text: string }> {
  if (isOver(state)) return new Map();
  const { setback } = setbackOf(board, state);
  return new Map<string, { icon: string; text: string }>([
    ...(isExposed(board, state) ? plantsAtRisk(board, state.patch, setback) : []).map(id => [id, { icon: setback.icon, text: `at risk from: ${setback.name}` }] as const),
    ...state.patch.filter(id => risksOf(board, state, id).length > 0).map(id => [id, { icon: '⚠️', text: `at risk: ${risksOf(board, state, id)[0].kind === 'food' ? 'only one kind of food here' : 'none of its usual homes here'}` }] as const),
    ...strippedNext(board, state).map(({ id, by }) => [id, { icon: '🍽️', text: `${nameOf(board, by)} is stripping it` }] as const),
    ...eatenNext(board, state).map(id => [id, { icon: '🦌', text: diesNext(board, state).includes(id) ? 'deer will eat the last of it this turn' : 'deer will thin it this turn' }] as const),
    ...attackedNext(board, state).map(({ id, by }) => [id, by.pest ? { icon: '🐛', text: `${nameOf(board, by.species.id)} is killing it` } : { icon: '🥀', text: 'being smothered' }] as const),
  ]);
}

/** Every move that can be paid for now. */
export function movesFrom(board: Board, state: GameState): Move[] {
  const all: Move[] = [
    ...state.row.map((id): Move => ({ type: 'add', id })),
    ...board.invaders.map((i): Move => ({ type: 'pull', id: i.species.id })),
    ...eatenNext(board, state).map((id): Move => ({ type: 'fence', id })),
    ...[...state.row, ...nearbyOf(board, state), ...state.patch].map((id): Move => ({ type: 'box', id })),
    { type: 'cull' }, { type: 'wall' }, { type: 'hunt' }, { type: 'volunteer' }, { type: 'protect' }, { type: 'dam' }, { type: 'drain' }, { type: 'pond' }, { type: 'crew' }, { type: 'deer_fence' }, { type: 'nursery' }, { type: 'swap' }, { type: 'mow_part' }, { type: 'mow' }, { type: 'mow_plan' }, { type: 'girdle' }, { type: 'fell' }, { type: 'gap_plan' },
  ];
  return all.filter(move => canDo(board, state, move));
}

/** Points, and what the state of the land is likely to bring in or cost in the turns left. */
function promise(board: Board, state: GameState, total: number): number {
  const left = TURNS - state.turn;
  const wish = wishOf(board, state)?.met && left > 0 ? WISH_BONUS * 0.8 : 0;
  // A wall or a hunt holds the deer off for some of the turns to come
  const harm = state.isHunted ? Math.min(1, left) : Math.max(0, Math.min(left, 6) - Math.max(0, state.wallUntil - state.turn));
  return total + wish + Math.min(left * 2, state.effort) * 0.8 + state.volunteers * left * 0.9 - Math.max(0, state.herd - 1) * harm * 0.35;
}

/** Actions in one turn that the search looks at */
const MOST_ACTIONS = 5;

/** A strong way to play on from here, found by keeping the most promising games after every action. */
export function bestGame(board: Board, from: GameState, width: number): GameState {
  type Entry = { state: GameState; worth: number };
  const best = (entries: Iterable<Entry>, count: number) => [...entries].sort((a, b) => b.worth - a.worth).slice(0, count);
  const keyOf = (s: GameState) => [[...s.patch].sort(), s.row, s.effort, s.herd, Object.entries(s.cover), JSON.stringify(s.count), s.herdBirths, JSON.stringify(s.regrowing), s.fenced, s.wallUntil, s.isHunted, s.volunteers, s.water, s.woody, s.light, s.opensAt, s.isProtected, s.held, wishOf(board, s)?.met].join('|');
  let games = [from];
  while (!isOver(games[0])) {
    const ended = new Map<string, Entry>();
    let open = games;
    for (let action = 0; action <= MOST_ACTIONS && open.length > 0; action++) {
      const next = new Map<string, Entry>();
      for (const state of open) {
        const after = endTurn(board, state);
        const key = keyOf(after);
        if (!ended.has(key)) ended.set(key, { state: after, worth: promise(board, after, totalOf(board, after)) });
        if (action === MOST_ACTIONS) continue;
        for (const move of movesFrom(board, state)) {
          // Reducing the herd looks good early on, and would spoil this wish
          if ((move.type === 'cull' || move.type === 'hunt') && board.wish?.kind === 'no_cull') continue;
          const acted = play(board, state, move);
          const actedKey = keyOf(acted);
          if (!next.has(actedKey)) next.set(actedKey, { state: acted, worth: promise(board, acted, totalOf(board, acted)) });
        }
      }
      open = best(next.values(), width).map(e => e.state);
    }
    games = best(ended.values(), width).map(e => e.state);
  }
  return games.sort((a, b) => totalOf(board, b) - totalOf(board, a))[0];
}

/**
 * A strong score for this puzzle, and the scores that earn each star. The search sees the whole
 * deck, which a player cannot, so stars ask for less.
 */
export function goalFor(board: Board, width = 8): Goal {
  const end = bestGame(board, startGame(board), width);
  const best = totalOf(board, end);
  return { best, end, stars: STAR_SHARES.map(share => Math.max(1, Math.round(best * share))) };
}

export const starsFor = (goal: Goal, total: number) => goal.stars.filter(needed => total >= needed).length;

export interface Puzzle { board: Board; goal: Goal }

const MIN_BEST = 60;
const MAX_CASUAL_SHARE = 0.45;
const CASUAL_GAMES = 8;
const PUZZLE_TRIES = 24;

/** The average score of someone who adds whatever fits and never looks after the land. */
function casualScore(board: Board): number {
  const random = seededRandom(`${board.seed}/casual`);
  let sum = 0;
  for (let i = 0; i < CASUAL_GAMES; i++) {
    let state = startGame(board);
    while (!isOver(state)) {
      const open = state.row.filter(id => canAdd(board, state, id));
      state = play(board, state, open.length > 0 ? { type: 'add', id: open[Math.floor(random() * open.length)] } : { type: 'end' });
    }
    sum += totalOf(board, state);
  }
  return sum / CASUAL_GAMES;
}

/**
 * The puzzle for a seed. Some deals are thin or play themselves, so deal again until good choices
 * pay off. Settles for the deal with the highest best score when the enabled data can't do better.
 */
export function buildPuzzle(allSpecies: Species[], allSymbiosis: Symbiosis[], rules: DeckRules, seed: string): Puzzle | null {
  const rank = ({ best, end }: Goal) => best + (end.wished ? 1000 : 0);
  let fallback: Puzzle | null = null;
  for (let deal = 0; deal < PUZZLE_TRIES; deal++) {
    const board = buildBoard(allSpecies, allSymbiosis, rules, deal === 0 ? seed : `${seed}/${deal}`);
    if (!board) return null;
    const puzzle = { board: { ...board, seed }, goal: goalFor(board) };
    // The wish has to go together with a good score
    const { best, end } = puzzle.goal;
    if (end.wished && best >= MIN_BEST && casualScore(board) <= best * MAX_CASUAL_SHARE) return puzzle;
    // Without a better deal, one where the wish can come true still goes first
    if (!fallback || rank(puzzle.goal) > rank(fallback.goal)) fallback = puzzle;
  }
  return fallback;
}
