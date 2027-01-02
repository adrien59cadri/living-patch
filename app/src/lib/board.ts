/** What a game is made of: the board that is dealt, the state it is in, and the moves. Types only. */
import type { LinkWords } from '../../../pack-tools/lib/interactions';
import type { CampaignWork } from '../../../pack-tools/lib/vocabulary';
import type { Deck, Species, Start } from '../types';
import type { Chapter } from './chapters';
import type { Level } from './level';
import type { Setback, SetbackId } from './setbacks';
import type { Setting } from './settings';
import type { Settlement } from './settlement';
import type { Retreat } from './stepBack';
import type { Store } from './waterBudget';
import type { Wish } from './wishes';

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
  settlement?: Deck['settlement'];
  seed: string;
  /** The kind of land the patch is on */
  setting: Setting;
  speciesById: Map<string, Species>;
  needs: Map<string, Need[]>;
  /** Only long games have soft needs */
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
  dailyGoal?: import('./dailyGoals').DailyGoal;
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
  /** Goals to meet, and what each chapter opens up */
  chapters?: Chapter[];
  /** Only with chapters: what counts as water life, and as a hunter from the top of the food chain */
  waterLife?: string[];
  topHunters?: string[];
  /** The species that nest in holes and take boxes. Left out where the game has no boxes */
  takesBox?: string[];
  /** Set where the game starts behind an old dam: how much water there is. See water.ts */
  startWater?: number;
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
  /** Only a story campaign patch restricts its work to this list. */
  campaignTools?: Deck['campaign_tools'];
  /** Knowledge this story-campaign game began with, fixed for replay. */
  campaignKnownAtStart?: CampaignWork[];
  /** Frozen at deal time. Missing on daily, Archive and pre-unlock games. */
  skirmishTools?: CampaignWork[];
  campaignId?: string;
  firstStoryCreek?: boolean;
  /** The story-only dry creek, from its own rules version. */
  fishingPond?: boolean;
  storyMeadow?: boolean;
  dryCreek?: boolean;
  /** The setbacks of a long game, in turn */
  setbacks?: Setback[];
  /** Board-specific room for a species. */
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
  /** Campaign work used in this game, reconstructed from its moves. */
  campaignKnown?: CampaignWork[];
  settlement?: Settlement;
  /** Turns already played */
  turn: number;
  /** What there is to spend on new species */
  effort: number;
  patch: string[];
  /** Planted this turn, before roots can hold against a flood. */
  freshPlants?: string[];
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
  store?: Store;
  /** The three openings in the dry creek's thicket. Null means a closed third. */
  fishing?: { reduced: boolean; algae: number; access: boolean; streak: number };
  meadow?: { ages: number[]; cuts: number; last: number; streak: number };
  dryCreek?: { slots: ({ until: number; tree?: string } | null)[]; quiet: number };
  /** Only on an old field: how far shrubs and trees have closed in, from 0, open, to 3, young woods, or 4 with `goesOn` */
  woody?: number;
  /** True where the field grows past young woods, on to shady woods */
  goesOn?: boolean;
  /** Only in shady woods: how much light reaches the floor. See light.ts */
  light?: number;
  /** The turn light was last let in */
  opened?: number;
  /** The turn a tree that was killed standing lets light in */
  opensAt?: number;
  /** Only at a slower pace: young plants, each with the turn at which it is grown */
  growing?: Record<string, number>;
  lastDailyLoss?: number;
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
    /** Story goals track the last weedy or otherwise interrupted turn separately. */
    lastWeed?: number; lastUnquiet?: number;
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

export type Move =
  // `open` names the place at the other end of a blocked stream, the others a species
  | { type: 'add' | 'pull' | 'fence' | 'box' | 'seed' | 'raise' | 'open' | 'ladder' | 'corridor' | 'event'; id: string }
  | { type: 'shell' | 'stock' | 'survey' }
  | { type: 'runoff_cut' | 'skim' | 'landing' | 'stepBack' | 'swap' | 'cull' | 'wall' | 'hunt' | 'volunteer' | 'protect' | 'dam' | 'drain' | 'build' | 'mend' | 'outlet' | 'close' | 'pond' | 'crew' | 'deer_fence' | 'nursery' | 'wish' | 'goOn' | 'end' | 'mow' | 'mow_part' | 'mow_plan' | 'girdle' | 'fell' | 'gap_plan' | 'share' };

export interface Loss {
  id: string;
  reason: string;
  /** For an animal that left: what it depended on, which went first */
  after?: string[];
}

export interface Score {
  settlement?: number;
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

/** What a deck decides about its games. Everything else is the same for all. */
export type Neighbor = NonNullable<Deck['neighbors']>[number];
export type DeckRules = Pick<Deck, 'settlement' | 'region' | 'lands' | 'grazer' | 'grazing' | 'invader_every' | 'neighbors' | 'begins_with' | 'opens' | 'roads'> & { id?: string; help?: Help; start?: Start };
/** One of several patches that help together, and which species it gave */
export interface Giver { place: string; name: string; gives: string[] }
/** What the player's other patches and the opened streams give a new game. Without a patch, `place` and `name` are empty. Kept with that game, so changing the other patch later can't change it */
export interface Help {
  /** The deck it was played with, and its name. The first of them if several help */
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
  /** Who gave what, if several patches help. Older games have help from one */
  from?: Giver[];
}

/** What decides how wet the ground is */
export type Ground = Pick<GameState, 'store' | 'long' | 'water' | 'woody' | 'goesOn' | 'light'>;

/** What still keeps an animal nearby from coming, or null when it comes at the end of this turn */
export type Lack = { kind: 'invader'; id: string } | { kind: 'need'; need: Need } | { kind: 'ground' } | { kind: 'food'; have: number; takes: number } | { kind: 'bank_trees'; have: number };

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

/** All it takes to count links */
export type Linked = Pick<Board, 'links' | 'speciesById'>;

export interface Goal {
  best: number;
  /** How that best game ended */
  end: GameState;
  stars: number[];
}

export interface Puzzle { board: Board; goal: Goal }
