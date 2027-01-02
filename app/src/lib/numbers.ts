/** The numbers of Build a Patch: prices, sizes and thresholds that more than one file uses. Why each is what it is: docs/game-design.md. */
import { LEVELS } from './level';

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
export const DECK_SIZE = 48;
export const LONG_DECK_SIZE = 90;
/** Behind a dam a long game holds places for plants of deep water, which are few (rules 10). Not more, as
 *  each takes a card from something else */
export const POND_PLANTS = 14;
/** Playable cards the row should offer whenever the deck still has them */
export const MIN_CHOICES = 3;
/** The most there can be of an animal at risk */
export const AT_RISK_ROOM = 4;
/** An animal that is not closely tied to what it eats here needs this many kinds of food */
export const VARIED_DIET = 2;
/** What holding off a setback for good costs */
export const LASTING_COST = 8;
/** With this many kinds of plants, a disease takes only half of the plant it strikes */
export const MIX_KINDS = 20;
/** This many beavers build a dam by themselves. While any live here, they keep it up */
export const BEAVERS_DAM = 4;
/** The player's own dam: what it costs to build and to mend, how long it holds, and from when it can be mended */
export const DAM_COST = 15;
export const MEND_COST = 6;
export const DAM_HOLDS = 12;
export const MEND_WITHIN = 6;
/** In the daily pond, enough beavers raise the water a step at this interval */
export const BEAVERS_RAISE_EVERY = 3;
export const DRAIN_COST = 3;
/** Mowing a third of the field, all of it, or a third each year for good */
export const MOW_PART_COST = 4;
export const MOW_COST = 5;
export const MOW_PLAN_COST = 20;
export const STORY_MOW_PLAN_COST = 9;
/** Letting light into a wood: a tree killed standing, one cut down, and one taken out whenever a gap closes */
export const GIRDLE_COST = 3;
export const FELL_COST = 5;
export const GAP_PLAN_COST = 20;
/** On ground that is too wet, or too dry, there is room for this many */
export const ROOM_TOO_WET = 6;
/** Natural holes are enough for this many of each species that nests in them. With boxes, only food limits it */
export const HOLES_HOLD = 6;
export const BOX_COST = 4;
/** Digging a pond, from the second chapter on */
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
/** Extra effort for a species that belongs in another kind of land */
export const AWAY_COST = { plant: 1, animal: 3 };
export const THREATENED_BONUS = 2;
export const HELD_BONUS = 10;
export const WISH_BONUS = 10;
/** An invasive plant that was pulled out is back after this many turns, unless enough natives were planted since */
export const REGROWS_AFTER = 4;
/** Kinds of thriving native plants that together smother weeds, from this chapter on */
export const SMOTHERS_FROM = 3;
export const COVER_UNDER_TREES = { shade: 6, ground: 8 };
export const COVER_IN_OPEN = { shade: 0, ground: 12 };
/** A species with this many links in the patch is one of its pillars. A keystone species needs fewer */
export const PILLAR_LINKS = 5;
export const KEYSTONE_LINKS = 3;
export const PILLAR_BONUS = 3;
/** Points for a plant, a plant eater, a hunter, and a hunter of hunters */
export const STEP_POINTS = [0, 2, 5, 9];

/** The most little-known species in a deck, and among the first cards */
export const MOST_DISCOVERIES = 5;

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
/** Of all it can eat, there have to be this many. More for an animal that belongs in another kind of land */
export const COMES_AT = 4;
export const COMES_AT_AWAY = 6;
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
