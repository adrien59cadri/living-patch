import { margin } from './fishing';
import { coverNeeded, smothers } from './smother';
import { VOLES_HOLD, isFloorPlant, isOpenLife } from './land';
import type { Species, Start } from '../types';
import { damBuilders, isThreatened, isWet, likesWetGround } from './ground';
import { floorPlants } from './landSteps';
import { dryTrees, dryWaterLife } from './dryCreek';
import { bankMixOf } from './bankMix';
import { BEAVERS_DAM, HEDGE_KINDS, KEYSTONE_LINKS, LIVING_BANK, PILLAR_LINKS, THRIVING_AT } from './numbers';
import { isThriving, pillarsOf } from './score';
import { HAND_WEEDING_RULES, HERD_EFFORT_RULES, LAND_GOALS_RULES, LONG_RULES, STAYING_INVADERS_RULES, STORY_WEED_ARRIVAL_RULES } from './rules';
import { bankOf, hedgeOf, setbackOf } from './trouble';
import type { Board, GameState, Need } from './board';
import { belongsIn, onlyIn, settingById } from './settings';
import type { Setting } from './settings';
import { fitAt, MARSH, MEADOW, WET_HABITATS } from './water';

/**
 * The chapters of a long game: each is a different job, with goals to meet, and opens up new species and
 * actions. The reasons are in docs/game-design.md. After the last one the game goes on without goals.
 */
export type ChapterGoal =
  | { kind: 'wild_finds' | 'settlers' | 'feeding'; count: number }
  | { kind: 'independent'; turns: number }
  | { kind: 'ages' }
  | { kind: 'animals'; count: number }
  /** Animals that would stay if any one species went */
  | { kind: 'backup'; count: number }
  /** Turns without a loss, counted from the start of the chapter at the earliest */
  | { kind: 'calm'; turns: number }
  | { kind: 'water' }
  | { kind: 'water_life'; count: number }
  | { kind: 'bank' }
  | { kind: 'bank_kinds'; count: number }
  | { kind: 'bank_mix' }
  /** Enough kinds of hedge trees and shrubs to join up the hedges */
  | { kind: 'hedges' }
  /** Kinds that need clean gravel in the stream */
  | { kind: 'gravel'; count: number }
  | { kind: 'top_hunters'; count: number }
  /** Turns without an invader */
  | { kind: 'clear'; turns: number }
  | { kind: 'weed_free'; turns: number }
  | { kind: 'quiet'; turns: number; animals: number; most: number }
  | { kind: 'settle_water' }
  | { kind: 'kept_pond'; count: number }
  | { kind: 'pond_edge' | 'pond_access' }
  | { kind: 'rotation' | 'refuge' }
  | { kind: 'dry_open' | 'dry_trees' | 'dry_pond' }
  | { kind: 'open'; turns: number }
  /** A herd no bigger than this */
  | { kind: 'few_deer'; most: number }
  /** Kinds of plants of open ground */
  | { kind: 'grassland'; count: number }
  /** Kinds of plants under the trees */
  | { kind: 'floor'; count: number }
  /** Turns in which light reached the floor of the woods */
  | { kind: 'lit'; turns: number }
  /** Species that many others are linked to */
  | { kind: 'pillars'; count: number }
  /** A setback in this chapter that costs no animal, though nothing was done to stop it */
  | { kind: 'storm' }
  | { kind: 'rare'; count: number }
  | { kind: 'thriving'; count: number }
  /** What keeps deer and invaders down once the player stops */
  | { kind: 'looked_after' }
  /** Turns in which the player only ended the turn */
  | { kind: 'hands_off'; turns: number }
  /** This share of the species there were when the chapter began, or as many others */
  | { kind: 'still_here' };

export interface Chapter {
  name: string;
  icon: string;
  /** What to do in it, in a sentence */
  job: string;
  /** None in the last one, which has no end */
  goals: ChapterGoal[];
  /** The species that join the pile when it begins */
  brings: string[];
  /** What else it opens up, besides those species */
  opens: string[];
}

/** A careful player meets the later ones, a careless one does not: see docs/game-design.md. The most a goal asks for. It asks for less where fewer are dealt, so that no chapter can get stuck */
const FIRST_ANIMALS = 15;
/** More where some come over by themselves, or doing nothing would nearly meet it */
const FIRST_ANIMALS_WITH_NEIGHBORS = 20;
const FIRST_BACKUP = 10;
/** Of all that is dealt, a goal asks for this share at most */
const REACHABLE = 0.6;
const FIRST_CALM = 3;
const WATER_SPECIES = 12;
const TOP_HUNTERS = 4;
const SECOND_CALM = 5;
const CLEAR_TURNS = 3;
const OPEN_TURNS = 10;
const LIT_TURNS = 10;
const FIRST_OPEN_TURNS = 4;
const FEW_DEER = 2;
const GRASSLAND = 10;
const POND_WATER_LIFE = 4;
const LATE_OPEN_TURNS = 3;
export const POND_GOAL_LOSS = 'The pond has lost its marsh water and cannot meet its goal. Repair the dam and feed the beavers to bring the water back.';
export const FIELD_GOAL_LOSS = 'The field has lost its open ground to thicket and cannot meet its goal. Mow it back open.';
const FIRST_FLOOR = 8;
const SECOND_FLOOR = 16;
const PILLARS = 25;
const RARE = 3;
const GRAVEL = 3;
const THRIVING = 8;
export const HANDS_OFF = 5;
/** The share of the plants that waits for the second chapter. More of those that do well here, as players add them first */
const HELD_BEST = 1 / 2;
const HELD_OTHERS = 1 / 4;
export const STILL_HERE = 0.9;

const creek = settingById('creek');
/** Where water life is found: the creek, and all still water and wet ground */
const wetPlaces: Setting = { ...creek, habitats: new Set([...creek.habitats, ...WET_HABITATS]) };
const VERTEBRATE = /^(bird|mammal|reptile|amphibian|fish)_/;
const CAN_BE_TOP = /^(bird|mammal|reptile)_/;

/** Fish, what lives only in and by the water, and what likes wet ground on land that has none */
function isWaterLife(species: Species, setting: Setting, isPlant: boolean): boolean {
  if (species.form === 'fish') return true;
  if (!belongsIn(species.habitat, setting)) return likesWetGround(species);
  return !isPlant && likesWetGround(species) && onlyIn(species.habitat, wetPlaces);
}

interface Dealt {
  setting: Setting;
  speciesById: Map<string, Species>;
  needs: Map<string, Need[]>;
  eats: Map<string, string[]>;
  hunters: Map<string, string[]>;
  start: string[];
  /** What comes by itself, so that it needs no card */
  comers: string[];
  /** Some come from the wild around it, not only from another patch of the player */
  hasNeighbors: boolean;
  deck: string[];
  /** What keeps each pest down */
  pestEaters: string[][];
  pondLife: string[];
  wetLife: string[];
  /** Trees and shrubs that hold a bank and were not dealt */
  spareBank: string[];
  /** Water is not what the second chapter is about: it is wet already, or a dry field */
  skipsWater: boolean;
  /** How the game began, when not in the usual way. The first chapter is about it */
  hasGrazer: boolean;
  situation?: Start;
  /** Plants on top of the cards, for the third chapter */
  laterPlants: string[];
  earlyBank?: readonly string[];
  version: number;
  /** Has all the room it wants on this land as it is at the start */
  isBest: (id: string) => boolean;
  isRare: (id: string) => boolean;
  /** How many pillars a patch of all these would have */
  pillarsAmong: (ids: string[]) => number;
}

export const startJob = (start: Start, version = LONG_RULES) =>
  start.goal === 'settle_water' && version >= LAND_GOALS_RULES ? 'Bring back the beavers and the water.' : start.job;

/** Splits what was dealt over the chapters. An animal never comes before the only things it can live on. */
export function chaptersOf(dealt: Dealt): { chapters: Chapter[]; deck: string[]; waterLife: string[]; topHunters: string[] } {
  const { setting, speciesById, needs, eats, hunters, comers, deck, pestEaters, pondLife, wetLife, skipsWater, situation } = dealt;
  const start = [...new Set([...dealt.start, ...comers])];
  const all = [...start, ...deck];
  const isWater = (id: string) => isWaterLife(speciesById.get(id)!, setting, !needs.has(id));

  /** Those, and every animal that could find nothing to live on without them */
  const withThoseRelying = (held: Set<string>) => {
    for (let grew = true; grew;) {
      grew = false;
      const here = all.filter(id => !held.has(id));
      for (const id of here) {
        if (start.includes(id) || !(needs.get(id) ?? []).some(n => !n.providers.some(p => p !== id && here.includes(p)))) continue;
        held.add(id);
        grew = true;
      }
    }
    return held;
  };
  const water = skipsWater ? new Set<string>() : withThoseRelying(new Set(deck.filter(id => isWater(id) && !dealt.earlyBank?.includes(id))));

  // Nothing here hunts them, and they hunt more than insects
  const early = deck.filter(id => !water.has(id));
  const top = new Set(early.filter(id => CAN_BE_TOP.test(id)
    && !(hunters.get(id) ?? []).some(h => h !== id && all.includes(h))
    && (eats.get(id) ?? []).filter(p => VERTEBRATE.test(p)).length >= 2));
  // Whatever runs wild, and every pest, keeps an answer from the first chapter on
  const answers = [...early.filter(id => speciesById.get(id)!.outbreaks).map(id => hunters.get(id) ?? []), ...pestEaters];
  for (const answer of answers) {
    const some = answer.filter(id => early.includes(id));
    if (some.length > 0 && some.every(id => top.has(id))) top.delete(some[0]);
  }
  // Between hedges, one of those that need clean gravel can come early, to show what mud does. The others wait for the river chapter
  const feeding = (id: string) => (eats.get(id) ?? []).length;
  const river = setting.id === 'hedgerows' ? withThoseRelying(new Set(early.filter(id => speciesById.get(id)!.clean_gravel).sort((a, b) => feeding(b) - feeding(a) || (a < b ? -1 : 1)).slice(1))) : new Set<string>();
  const later = withThoseRelying(new Set([...water, ...top, ...river]));
  const inWater = deck.filter(id => water.has(id));
  const atTheTop = deck.filter(id => later.has(id) && !water.has(id) && !river.has(id));
  const dealtFirst = deck.filter(id => !later.has(id));
  const held = new Set<string>();
  {
    // As many of those that do well here as of the others, and never the only food or home of an animal dealt before
    const eaters = dealtFirst.filter(id => needs.has(id));
    const isAskedFor = (id: string) => !!dealt.earlyBank?.includes(id) || situation?.goal === 'bank' && !!speciesById.get(id)!.holds_banks;
    const isSpare = (id: string) => !isAskedFor(id) && eaters.every(e => needs.get(e)!.every(n => !n.providers.includes(id)
      || n.providers.filter(p => p !== id && !held.has(p) && (start.includes(p) || dealtFirst.includes(p))).length > 1));
    for (const isBest of [true, false]) {
      const plants = dealtFirst.filter(id => !needs.has(id) && dealt.isBest(id) === isBest);
      const most = Math.floor(plants.length * (isBest ? HELD_BEST : HELD_OTHERS));
      for (const id of plants.reverse()) if ([...held].filter(h => dealt.isBest(h) === isBest).length < most && isSpare(id)) held.add(id);
    }
  }
  const first = dealtFirst.filter(id => !held.has(id));
  const heldPlants = deck.filter(id => held.has(id));

  const animals = first.filter(id => needs.has(id));
  const reach = [...start, ...first];
  const withBackup = animals.filter(id => hasBackup(needs.get(id)!, reach)).length;
  const upTo = (most: number, supply: number) => Math.min(most, Math.floor(supply * REACHABLE));
  const isWood = setting.id === 'shady_woods';
  const isHedged = setting.id === 'hedgerows';
  const gravel = all.filter(id => speciesById.get(id)!.clean_gravel).length;
  const isFloor = (id: string) => isFloorPlant(speciesById.get(id)!);
  const isGrassland = (id: string) => !needs.has(id) && isOpenLife(speciesById.get(id)!);
  /** What only this start asks for, in place of animals with a second food */
  const ownGoal = (goal: Start['goal']): ChapterGoal => {
    switch (goal) {
      case 'bank': case 'settle_water': return { kind: goal };
      case 'few_deer': return !dealt.hasGrazer ? { kind: 'clear', turns: CLEAR_TURNS } : { kind: 'few_deer', most: FEW_DEER };
      case 'grassland': return { kind: 'grassland', count: upTo(GRASSLAND, reach.filter(isGrassland).length) };
      case 'open': return { kind: 'open', turns: FIRST_OPEN_TURNS };
      case 'clear': return { kind: 'clear', turns: CLEAR_TURNS };
    }
  };
  /** A goal the first chapter had already is not asked for again */
  const orElse = (goal: ChapterGoal, other: ChapterGoal): ChapterGoal => (situation?.goal === goal.kind ? other : goal);
  const animalGoal: ChapterGoal = { kind: 'animals', count: upTo(dealt.hasNeighbors ? FIRST_ANIMALS_WITH_NEIGHBORS : FIRST_ANIMALS, animals.length) };
  const takeRoot: Chapter = situation ? {
    name: situation.name, icon: situation.icon, job: startJob(situation, dealt.version),
    goals: [ownGoal(situation.goal), animalGoal, { kind: 'calm', turns: FIRST_CALM }],
    brings: [], opens: [],
  } : isWood ? {
    name: 'Under the trees', icon: '🌱',
    job: 'The tall trees and their birds are here, but the floor is full of weeds. Pull them out, and plant what grows in the shade.',
    goals: [{ kind: 'floor', count: upTo(FIRST_FLOOR, reach.filter(isFloor).length) }, { kind: 'clear', turns: CLEAR_TURNS }, { kind: 'calm', turns: FIRST_CALM }],
    brings: [], opens: [],
  } : {
    name: 'Take root', icon: '🌱',
    job: 'Get plants growing, and the first animals that live on them.',
    goals: [animalGoal, { kind: 'backup', count: upTo(FIRST_BACKUP, withBackup) }, { kind: 'calm', turns: FIRST_CALM }],
    brings: [], opens: [],
  };
  const waterLife = [...inWater.filter(isWater), ...pondLife, ...wetLife];
  const hunterGoal: ChapterGoal & { count: number } = { kind: 'top_hunters', count: upTo(TOP_HUNTERS, atTheTop.length) };
  /** By the creek and on the land beside it nothing is short of water, so each has its own trouble to mend */
  const landJob = (): Pick<Chapter, 'name' | 'icon' | 'job' | 'goals'> => {
    const calm: ChapterGoal = { kind: 'calm', turns: SECOND_CALM };
    const clear: ChapterGoal = { kind: 'clear', turns: CLEAR_TURNS };
    const planted = [...reach, ...heldPlants];
    if (setting.id === 'woods') return {
      name: 'Fill the forest floor', icon: '🌿',
      job: !dealt.hasGrazer ? 'Keep weeds out and plant the forest floor.' : 'Deer eat what grows under the trees. Bring the herd down, and plant the floor again.',
      goals: [!dealt.hasGrazer ? clear : orElse({ kind: 'few_deer', most: FEW_DEER }, clear), { kind: 'floor', count: upTo(FIRST_FLOOR, planted.filter(isFloor).length) }, calm],
    };
    if (setting.id === 'meadow') return {
      name: 'Fill the meadow', icon: '🌼',
      job: 'Invasive plants take open ground. Keep them out, and fill it with grasses and wildflowers.',
      goals: [{ kind: 'grassland', count: upTo(GRASSLAND, planted.filter(isGrassland).length) }, clear, calm],
    };
    return {
      name: 'Heal the creek', icon: '🌊',
      job: 'Floods tear at the banks. Hold them with trees and shrubs, and bring back the life of the water.',
      // Without a pond or a dam, which this chapter does not ask for
      goals: [orElse({ kind: 'bank' }, clear), { kind: 'water_life', count: upTo(WATER_SPECIES, inWater.filter(isWater).length) }, calm],
    };
  };
  const second: Chapter = isWood
    ? {
      name: 'Let the light in', icon: '🌤️',
      job: 'Take out a tree here and there, and plant the gaps before weeds fill them. The crowns close over them again.',
      goals: [{ kind: 'floor', count: upTo(SECOND_FLOOR, [...reach, ...heldPlants].filter(isFloor).length) }, { kind: 'lit', turns: LIT_TURNS }, { kind: 'calm', turns: SECOND_CALM }],
      brings: [...atTheTop, ...heldPlants], opens: ['keeping the gaps open', 'a yearly hunt', 'trained volunteers'],
    }
    : setting.id === 'old_field'
    ? {
      name: 'Keep it open', icon: '🌾',
      job: 'Shrubs and trees keep closing in. Find a way to hold the meadow open, and make room for hunters.',
      goals: [hunterGoal, { kind: 'open', turns: OPEN_TURNS }, { kind: 'calm', turns: SECOND_CALM }],
      brings: [...atTheTop, ...heldPlants], opens: ['mowing a third each year', 'a yearly hunt', 'trained volunteers'],
    }
    : isHedged
    ? {
      name: 'Join up the hedges', icon: '🌳',
      job: 'Rain washes soil off bare fields into the stream. Plant hedges to hold it back, and hunters will follow their prey along them.',
      goals: [{ kind: 'hedges' }, hunterGoal, { kind: 'calm', turns: SECOND_CALM }],
      brings: [...atTheTop, ...heldPlants], opens: ['a yearly hunt', 'trained volunteers'],
    }
    : skipsWater
    ? {
      name: 'Bring back the hunters', icon: '🦉',
      job: setting.id === 'beaver_pond'
        ? `Hunters at the top need a rich patch below them. ${dealt.version >= LAND_GOALS_RULES ? 'Keep the pond and its beavers.' : 'Settle how much water there will be.'}`
        : 'Hunters at the top need a rich patch below them. Keep invaders out of the marsh.',
      goals: [hunterGoal, setting.id === 'beaver_pond' ? orElse({ kind: 'settle_water' }, { kind: 'clear', turns: CLEAR_TURNS }) : { kind: 'clear', turns: CLEAR_TURNS }, { kind: 'calm', turns: SECOND_CALM }],
      brings: [...atTheTop, ...heldPlants], opens: ['a yearly hunt', 'trained volunteers'],
    }
    : { ...landJob(), brings: [...inWater, ...dealt.spareBank, ...heldPlants], opens: ['a pond', 'a dam', 'a yearly hunt', 'trained volunteers'] };
  const open: Chapter = { name: 'Your own way', icon: '🌳', job: '', goals: [], brings: [], opens: [] };
  const rare = upTo(RARE, all.filter(dealt.isRare).length);
  const whole: Chapter = {
    name: isHedged ? 'A clean river' : 'Make it whole', icon: isHedged ? '🐟' : '🦅',
    job: isHedged ? 'Bring back what needs clean gravel. Pearl mussels are last: their young ride on salmon and trout.' : skipsWater ? 'Tie the patch together, so that a bad turn costs no animal.' : 'Bring back the hunters at the top, and tie the patch together, so that a bad turn costs no animal.',
    goals: [
      isHedged && gravel > 1 ? { kind: 'gravel', count: Math.min(GRAVEL, gravel - 1) } : !skipsWater && hunterGoal.count > 0 ? hunterGoal : rare > 1 ? { kind: 'rare', count: rare } : { kind: 'thriving', count: upTo(THRIVING, animals.length) },
      { kind: 'pillars', count: upTo(PILLARS, dealt.pillarsAmong(all)) }, { kind: 'storm' },
    ],
    brings: [...(skipsWater ? [] : atTheTop), ...river, ...dealt.laterPlants], opens: ['a deer fence', 'a plant nursery'],
  };
  const letGo: Chapter = {
    name: 'Let it go', icon: '🍃',
    job: `Set up what works without you. Then only end turns, ${HANDS_OFF} in a row, and see if it stands.`,
    goals: [{ kind: 'looked_after' }, { kind: 'hands_off', turns: HANDS_OFF }, { kind: 'still_here' }],
    brings: [], opens: [],
  };
  if (dealt.version >= LAND_GOALS_RULES) {
    const later = [...new Set([...all, ...dealt.laterPlants])];
    const goals: ChapterGoal[] = setting.id === 'old_field'
      ? [{ kind: 'open', turns: LATE_OPEN_TURNS }, { kind: 'grassland', count: upTo(GRASSLAND, later.filter(isGrassland).length) }]
      : setting.id === 'beaver_pond'
        ? [{ kind: 'kept_pond', count: upTo(POND_WATER_LIFE, later.filter(id => fitAt(speciesById.get(id)!, MEADOW) === 'none').length) }]
        : [];
    whole.goals.push(...goals);
    letGo.goals.push(...goals);
  }
  const chapters = [takeRoot, second, whole, letGo, open];
  if (!dealt.hasGrazer) for (const chapter of chapters) {
    chapter.opens = chapter.opens.filter(action => action !== 'a yearly hunt' && action !== 'a deer fence');
  }
  return { chapters, deck: first, waterLife, topHunters: atTheTop };
}

/** The same board with more asked of one chapter, for a mission of a campaign. Goals change nothing else, so a game plays the same */
export function withGoals(board: Board, number: number, more: ChapterGoal[]): Board {
  const { chapters } = board;
  if (!board.grazer) more = more.filter(goal => goal.kind !== 'few_deer');
  if (!chapters || more.length === 0) return board;
  const here = [...new Set([...board.start, ...(board.comers ?? []), ...board.deck, ...chapters.slice(0, number).flatMap(c => c.brings)])];
  const animals = here.filter(id => board.needs.has(id));
  const reach = (kind: ChapterGoal['kind']): number => {
    switch (kind) {
      case 'animals': case 'thriving': return animals.length;
      case 'backup': return animals.filter(id => hasBackup(board.needs.get(id)!, here)).length;
      case 'pillars': return pillarsOf(board, here).size;
      case 'top_hunters': return board.topHunters!.filter(id => here.includes(id)).length;
      case 'water_life': return board.waterLife!.filter(id => here.includes(id)).length;
      default: return Infinity;
    }
  };
  const asked = more.map(goal => ('count' in goal ? { ...goal, count: Math.min(goal.count, Math.floor(reach(goal.kind) * REACHABLE)) } : goal));
  return {
    ...board,
    chapters: chapters.map((c, i) => (i !== number - 1 ? c : { ...c, goals: [...c.goals.filter(g => !asked.some(a => a.kind === g.kind)), ...asked] })),
  };
}

/** True when at least two of these species can meet each need */
const hasBackup = (needs: Need[], here: string[], hasBox = false) =>
  needs.every(n => (n.isHome && hasBox) || n.providers.filter(p => here.includes(p)).length > 1);

/** Animals that would stay if any one species went */
const backedUp = (board: Board, state: Pick<GameState, 'patch' | 'long'>): string[] =>
  state.patch.filter(id => board.needs.has(id) && hasBackup(board.needs.get(id)!, state.patch, state.long?.boxes?.includes(id)));

export interface Progress { met: boolean; text: string; progress: string; help: string }

/** The goals of the chapter that is being played, and how far along each is. Empty when there are none */
export function goalsNow(board: Board, state: GameState): Progress[] {
  const long = state.long;
  if (!board.chapters || !long?.chapter) return [];
  const count = (text: string, have: number, need: number, help: string): Progress => ({ met: have >= need, text, progress: `${Math.min(have, need)} of ${need}`, help });
  const here = (ids: string[]) => ids.filter(id => state.patch.includes(id)).length;
  const animals = state.patch.filter(id => board.needs.has(id));
  return board.chapters[long.chapter - 1].goals.map(goal => {
    switch (goal.kind) {
      case 'wild_finds': return count('Survey wild young on different turns', state.settlement!.finds, goal.count, 'Lay shell, then survey on turns with wild young. Earlier records stay in your field notes even if the colony dies.');
      case 'ages': return count('Older oysters and wild young together', Number(state.settlement!.grown > 0) + Number(state.settlement!.wild > 0), 2, 'Young become older after one turn if they survive. Lay more shell to help replace losses.');
      case 'settlers': return count('Surveys with wild young in this run', state.settlement!.evidence, goal.count, 'Survey before ending the turn. Deliveries and total losses clear this run.');
      case 'independent': return count('Turns alive without deliveries', state.settlement!.independent, goal.turns, 'The run carries across chapters. A delivery or losing all oysters starts it over.');
      case 'feeding': return count('Hunters with prey here', animals.filter(id => board.eats.get(id)?.some(prey => prey !== id && animals.includes(prey))).length, goal.count, 'Each kind of hunter needs at least one other animal here that it eats.');
      case 'animals': return count(`${goal.count} kinds of animals`, animals.length, goal.count, 'Counts the kinds, not how many there are of each.');
      case 'backup': return count(`${goal.count} animals with a second food or home`, backedUp(board, state).length, goal.count, 'An animal that lives on a single species leaves when that one goes. Give it something else as well.');
      case 'calm': return count(`${goal.turns} turns without losing a species`, state.turn - Math.max(long.lastLoss, long.began ?? 0), goal.turns, 'Starts again each time a species is lost.');
      case 'water': return { met: !!long.hasPond || isWet(state), text: 'Water on the land', progress: long.hasPond || isWet(state) ? 'Done' : 'Not yet', help: `Dig a pond, or dam the creek. ${BEAVERS_DAM} beavers dam it by themselves.` };
      case 'water_life': return count(`${goal.count} kinds of water life`, here(board.waterLife!), goal.count, 'Fish, frogs, water plants, and whatever else lives in water or on wet ground.');
      case 'pond_edge': {
        const pond = state.fishing!;
        return count('Reduce runoff, grow two bank plants and open three water sections', Number(pond.reduced) + Math.min(2, margin(board, state)) + Math.min(3, 4 - pond.algae), 6, 'Invite volunteers. Cut fertilizer runoff and add two kinds that hold banks. Algae then clear one section per turn.');
      }
      case 'pond_access': return count('Keep the fishing spot and wildlife for five turns', state.fishing!.streak, 5, 'Open a fishing spot. Keep two bank plant kinds, at least three open sections and four animal kinds for five turns.');
      case 'rotation': return count('Mow each third once', state.meadow?.cuts ?? 0, 3, 'Invite volunteers. Mow one third at a time, about two turns apart. Sow grasses and wildflowers between cuts.');
      case 'refuge': return count('Keep a living refuge for six turns', state.meadow?.streak ?? 0, 6, 'Keep three open-ground plants including a wildflower, four animal kinds and cover aged 3–7 turns. No third can reach 8. Mow every two turns or pay volunteers once. If manual cuts leave little for plants, try the yearly hunt and weed crew.');
      case 'dry_open': return count('Open all three thirds', state.dryCreek?.slots.filter(Boolean).length ?? 0, 3, 'Mow each third. An opening without a young bank tree closes after four turns.');
      case 'dry_trees': return count('Three bank trees thriving', dryTrees(board, state), 3, `Grow black willow, silver maple and river birch to ${THRIVING_AT} each. Fence them against deer.`);
      case 'dry_pond': {
        const beavers = damBuilders(board, state);
        const wet = (state.water ?? MEADOW) >= MARSH;
        const kinds = dryWaterLife(board, state);
        const quiet = state.dryCreek?.quiet ?? 0;
        return { met: beavers >= BEAVERS_DAM && wet && kinds >= 4 && quiet >= 5,
          text: 'Beavers, water life and five quiet turns',
          progress: `${Math.min(beavers, BEAVERS_DAM)} of ${BEAVERS_DAM} beavers · ${wet ? 'marsh or pond' : 'too dry'} · ${Math.min(kinds, 4)} of 4 water kinds · ${Math.min(quiet, 5)} of 5 quiet turns`,
          help: `Keep four beavers, at least marsh, and four other kinds that cannot live on dry meadow. Five quiet turns have no species lost or weeds spreading.${(board.rules ?? 0) >= STORY_WEED_ARRIVAL_RULES ? ' A newly arriving weed does not interrupt the count.' : ''}` };
      }
      case 'bank': return count(`${LIVING_BANK} trees or shrubs that hold the bank`, bankOf(board, state.patch).length, LIVING_BANK, 'Their roots hold the soil when it floods. Their cards say so.');
      case 'bank_kinds': return count(`${goal.count} kinds of plants that hold the bank`, bankOf(board, state.patch).length, goal.count, 'Their cards say they hold the bank.');
      case 'bank_mix': {
        const mix = bankMixOf(state.patch);
        const missing = [!mix.rush && 'deep-rooted rush', !mix.shrub && 'bank shrub', !mix.tree && 'bank tree'].filter(Boolean);
        return { met: missing.length === 0, text: 'Grow a mix to hold the bank',
          progress: missing.length ? `Missing: ${missing.join(', ')}` : 'Rush, shrub and tree',
          help: 'Grow a deep-rooted rush, a bank shrub and a bank tree. Read the field guide to find out which plants can help.' };
      }
      case 'hedges': return count(`${HEDGE_KINDS} kinds of hedge trees and shrubs`, hedgeOf(board, state.patch).length, HEDGE_KINDS, 'Such as oak, hazel, hawthorn and gorse. Their cards say so. Together they stop muddy runoff.');
      case 'gravel': return count(`${goal.count} kinds that need clean gravel`, state.patch.filter(id => board.speciesById.get(id)!.clean_gravel).length, goal.count, 'Salmon, trout, brook lampreys and pearl mussels. Mud in the stream drives them out.');
      case 'top_hunters': return count(`${goal.count} hunters that nothing here hunts`, here(board.topHunters!), goal.count, 'Such as hawks, owls and foxes. Each needs prey to live on.');
      case 'clear': return count((board.rules ?? 0) >= STAYING_INVADERS_RULES ? `${goal.turns} turns in which no invader stays` : `${goal.turns} turns without an invader`, state.turn - Math.max(long.lastInvader ?? 0, long.began ?? 0), goal.turns, 'Pull invaders out as soon as they come, and plant natives in their place.');
      case 'weed_free': {
        const newArrivalRule = (board.rules ?? 0) >= STORY_WEED_ARRIVAL_RULES;
        const have = !newArrivalRule && board.invaders.some(i => !i.pest && state.cover[i.species.id] > 0)
          ? 0 : state.turn - Math.max(long.lastWeed ?? 0, long.began ?? 0);
        return count(newArrivalRule ? `${goal.turns} turns in which no weed stays` : `${goal.turns} turns without weeds`, have, goal.turns,
          newArrivalRule
            ? ((board.rules ?? 0) >= HAND_WEEDING_RULES ? 'Pull by hand for effort from turn one. ' : '') +
              'Only weeds already here that stay through the turn reset the count. New arrivals do not.'
            : 'Pull out invasive plants and keep them from returning.');
      }
      case 'quiet': return count(`${goal.turns} quiet turns`, animals.length < goal.animals || state.herd > goal.most ? 0 : state.turn - Math.max(long.lastUnquiet ?? 0, long.began ?? 0), goal.turns, `Keep at least ${goal.animals} animal kinds and at most ${goal.most} deer, without losing a species or weeds spreading.${(board.rules ?? 0) >= STORY_WEED_ARRIVAL_RULES ? ' A newly arriving weed does not interrupt the count.' : ''}`);
      case 'pillars': return count(`${goal.count} pillars`, pillarsOf(board, state.patch).size, goal.count, `Species with ${PILLAR_LINKS} links or more in your patch, or ${KEYSTONE_LINKS} for a keystone. They have a green 🔗.`);
      case 'storm': {
        const { setback, strikes } = setbackOf(board, state);
        const met = long.weathered > (long.weatheredBefore ?? 0);
        const turns = strikes - state.turn;
        return { met, text: 'A setback that costs no animal', progress: met ? 'Done' : `${setback.name} in ${turns} turn${turns === 1 ? '' : 's'}`, help: `Pay nothing to stop it, or it does not count. Animals stay if they have something else to live on.${board.soft && !board.animalsCome ? ' Those already at risk are not held against you.' : ''}` };
      }
      case 'rare': return count(`${goal.count} threatened species`, state.patch.filter(id => isThreatened(board.speciesById.get(id)!)).length, goal.count, 'Their cards say so. They have a ⭐.');
      case 'thriving': return count(`${goal.count} kinds of animals thriving`, state.patch.filter(id => isThriving(board, state, id)).length, goal.count, `An animal thrives from ${THRIVING_AT} of its kind on. More food means more of them.`);
      case 'looked_after': {
        const canSmother = coverNeeded(board, state) !== null;
        const isWeeded = !!long.hasCrew || smothers(board, state);
        const orCover = canSmother ? ', or enough native plants to smother them' : '';
        if (!board.grazer) return count('Weeds are looked after', Number(isWeeded), 1, `Train volunteers to pull weeds without you${orCover.replace('or enough', 'or grow enough')}.`);
        const isKept = state.isHunted || !!long.hasDeerFence;
        return { met: isKept && isWeeded, text: 'Deer and weeds are looked after', progress: `${Number(isKept) + Number(isWeeded)} of 2`, help: `A yearly hunt or a deer fence for the deer, and trained volunteers for the weeds${orCover}. Both go on without you.` };
      }
      case 'hands_off': return count(`${goal.turns} turns without your help`, state.turn - Math.max(long.lastHelp ?? 0, long.began ?? 0), goal.turns, 'Only end the turn. Anything else you do starts the count again.');
      case 'still_here': {
        const need = Math.ceil((long.speciesBefore ?? 0) * STILL_HERE);
        return count(`At least ${need} species`, state.patch.length, need, `That is ${Math.round(STILL_HERE * 100)}% of the ${long.speciesBefore ?? 0} you had when this chapter began. A few may come and go.`);
      }
      case 'open': return count(`${goal.turns} turns without a thicket`, state.turn - Math.max(long.lastThicket ?? 0, long.began ?? 0), goal.turns, `Mow, or keep ${VOLES_HOLD} voles in the grass: they eat the seedlings of trees.`);
      case 'few_deer': {
        const help = !board.campaignTools ? 'Reduce the herd, or pay for a yearly hunt.'
          : (board.rules ?? 0) >= HERD_EFFORT_RULES ? 'Reduce the herd for effort alone. A yearly hunt needs volunteers and a previous reduction.'
          : 'Invite volunteers before reducing the herd or arranging a yearly hunt.';
        return { met: state.herd <= goal.most, text: `At most ${goal.most} deer`, progress: `${state.herd} now`, help: `${help} Those that stay go on breeding.` };
      }
      case 'grassland': return count(`${goal.count} kinds of grasses and wildflowers`, state.patch.filter(id => !board.needs.has(id) && isOpenLife(board.speciesById.get(id)!)).length, goal.count, 'Plants of open ground. Trees and shrubs do not count.');
      case 'floor': return count(`${goal.count} kinds of plants under the trees`, floorPlants(board, state.patch).length, goal.count, 'Shrubs, vines, ferns and wildflowers. Trees do not count.');
      case 'lit': return count(`${goal.turns} turns with light on the floor`, state.turn - Math.max(long.lastShade ?? 0, long.began ?? 0), goal.turns, 'Kill or cut a tree. Starts again when the woods fall back into deep shade.');
      case 'settle_water': {
        const beavers = damBuilders(board, state);
        const old = (board.rules ?? 0) < LAND_GOALS_RULES;
        const met = (old && state.water === MEADOW) || beavers >= BEAVERS_DAM;
        return { met, text: `${BEAVERS_DAM} beavers keep the dam${old ? ', or it becomes a meadow' : ''}`, progress: met ? 'Done' : `${beavers} beaver${beavers === 1 ? '' : 's'}`, help: `Feed your beavers well and they look after the pond.${old ? ' Or let the water out a step at a time.' : ''}` };
      }
      case 'kept_pond': {
        const beavers = damBuilders(board, state);
        const wet = (state.water ?? MEADOW) >= MARSH;
        const kinds = state.patch.filter(id => fitAt(board.speciesById.get(id)!, MEADOW) === 'none').length;
        return { met: beavers >= BEAVERS_DAM && wet && kinds >= goal.count,
          text: `Keep the pond and ${goal.count} kinds that need water`,
          progress: `${Math.min(beavers, BEAVERS_DAM)} of ${BEAVERS_DAM} beavers · ${wet ? 'water kept' : 'too dry'} · ${Math.min(kinds, goal.count)} of ${goal.count} water kinds`,
          help: 'Feed the beavers, repair the dam and let the water rise to marsh or pond. Keep species that cannot live without the water.' };
      }
    }
  });
}

/** Whether adding this species brings a goal of this chapter closer. Not said of goals that nearly every card helps */
export function helpsGoal(board: Board, state: GameState, id: string): boolean {
  const long = state.long;
  if (!board.chapters || !long?.chapter || long.isDone) return false;
  const { goals } = board.chapters[long.chapter - 1];
  const progress = goalsNow(board, state);
  const species = board.speciesById.get(id)!;
  return goals.some((goal, i) => {
    if (progress[i].met) return false;
    switch (goal.kind) {
      case 'top_hunters': return board.topHunters!.includes(id);
      case 'water_life': return board.waterLife!.includes(id);
      case 'pond_edge': case 'pond_access': case 'bank': case 'bank_kinds': return !!species.holds_banks;
      case 'hedges': return !!species.makes_hedge;
      case 'gravel': return !!species.clean_gravel;
      case 'rare': return isThreatened(species);
      case 'settle_water': return !!species.builds_dams;
      case 'kept_pond': return !!species.builds_dams || fitAt(species, MEADOW) === 'none';
      case 'open': return !!species.eats_seedlings;
      case 'grassland': return !board.needs.has(id) && isOpenLife(species);
      case 'floor': return isFloorPlant(species);
      default: return false;
    }
  });
}
