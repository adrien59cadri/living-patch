import { LEVELS } from './levels';
import type { LevelId } from './levels';
import { INTERACTION_VERBS } from '../../../pack-tools/lib/interactions';
import type { InteractionVerb } from '../../../pack-tools/lib/interactions';
import type { Species, Symbiosis } from '../types';
import { FUNGI_FORMS, PLANT_FORMS } from './designTokens';
import { getCommonName } from './labels';
import { SETTINGS, belongsIn } from './settings';
import type { Setting } from './settings';
import { SETBACKS, SETBACKS_IN } from './setbacks';
import type { Setback } from './setbacks';
import { WISH_KINDS, isInGroup, wishProgress, wishText } from './wishes';
import type { GroupId, Wish, WishKind } from './wishes';
import deerFile from '../data/deer.json';

/**
 * Build a Patch: each turn, spend effort on species and on looking after the land, then end the turn and
 * the deer and the invasive plants have theirs. An animal stays only while something it needs is in the patch. Everything here is worked out from the dataset. The rules and the
 * reasons for them are in docs/game-design.md: keep it in step with this file.
 *
 * The numbers were tuned by simulation: someone who only adds species does much worse than someone
 * who also looks after the land.
 */

export const TURNS = 16;
export const ROW_SIZE = 5;
/** The first and last turn after which each invasive plant can come, and the setback */
export const INVADERS_ARRIVE = [[2, 4], [7, 9]] as const;
export const SETBACK_STRIKES = [11, 13] as const;

/** Deer at the start, how often there is one more, and the most the land can hold */
export const STARTING_HERD = 2;
export const HERD_GROWS_EVERY = 2;
export const MOST_DEER = 6;
/** A herd this big eats one plant a turn, then two */
export const HERD_EATS = [3, 5] as const;
/** An invasive plant spreads one step a turn, up to this many. It smothers one plant a turn for each step */
export const MOST_COVER = 3;
/** Points lost for each step an invasive plant has spread */
export const COVER_POINTS = 2;

/** What looking after the land costs, in effort */
export const SWAP_COST = 1;
export const FENCE_COST = 1;
export const CULL_COST = 3;
export const CULL_SIZE = 2;
export const PROTECT_COST = 3;
/** The first group of volunteers, and how much more each next one takes to organise */
export const VOLUNTEER_COST = 6;
export const VOLUNTEER_COST_RISES = 3;
export const MOST_VOLUNTEERS = 3;
const pullCost = (cover: number) => 1 + cover;

/** The most dots of strength a species can have */
export const MOST_STRENGTH = 3;
/** What the starting plants have, and what a plant needs before a newcomer can live on it */
export const ROOTED = 2;
/** Turns in peace to go from 1 dot to 2, and from 2 to 3 */
export const GROWS_IN = [2, 3] as const;
/** Dots a flood or drought takes. Deer and invasive plants take 1 a turn, and the blight takes all */
export const SETBACK_TAKES = 2;

const STARTING_PLANTS = 4;
const DECK_SIZE = 48;
const MIN_PLANTS = 20;
/** Playable cards the row should offer whenever the deck still has them */
const MIN_CHOICES = 2;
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
const STAR_SHARES = [0.35, 0.6, 0.85];

const DEER = 'mammal_white-tailed-deer';
const DAMAGED_BY_DEER = new Set(deerFile.eaten);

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
}

export interface Link { from: string; to: string; phrase: string }

/** Everything about one puzzle that does not change during play. */
export interface Board {
  seed: string;
  /** Normal when left out */
  level?: LevelId;
  /** The kind of land the patch is on */
  setting: Setting;
  speciesById: Map<string, Species>;
  needs: Map<string, Need[]>;
  /** One link per pair of species */
  links: Link[];
  start: string[];
  deck: string[];
  /** Invasive plants, in the order they come, and the turn after which each does */
  invaders: Invader[];
  setback: Setback;
  /** The setback comes after this many turns */
  setbackStrikes: number;
  /** Deer at the start */
  herd: number;
  /** Plants deer eat, and whether deer damage them badly enough to pick them first */
  browsed: Map<string, boolean>;
  /** Left out of the guided game */
  wish: Wish | null;
}

export interface Invader { species: Species; targets: string[]; arrives: number }

export interface GameState {
  /** Turns already played */
  turn: number;
  /** What there is to spend on new species */
  effort: number;
  patch: string[];
  row: string[];
  deck: string[];
  /** How many deer there are */
  herd: number;
  /** The most there have been */
  mostDeer: number;
  /** How often the player reduced the herd */
  culls: number;
  /** How far each invasive plant has spread, by its ID. Those that are not here are left out */
  cover: Record<string, number>;
  /** Invasive plants that were pulled out and may come back: when, and how many plants went in since */
  regrowing: Record<string, { back: number; planted: number }>;
  /** How strong each species is, in dots, and how many turns it has grown towards the next. Left out: 1 dot */
  strength: Record<string, Strength>;
  /** Plants the deer can't reach */
  fenced: string[];
  /** Each adds 1 effort a turn */
  volunteers: number;
  lost: Loss[];
  /** The player has paid to stop the setback */
  isProtected: boolean;
  /** The setback struck, nothing was done to stop it, and no animal left */
  held: boolean;
  /** The game is over and the wish came true */
  wished: boolean;
  /** The events of the last move. What it did to the score is worked out in points.ts */
  news: string[];
}

export type Move =
  | { type: 'add' | 'pull' | 'fence'; id: string }
  | { type: 'swap' | 'cull' | 'volunteer' | 'protect' | 'end' };

export interface Strength {
  dots: number;
  /** Turns in peace towards the next dot */
  grown: number;
  /** For an animal that has gone hungry: what it lived on */
  missing?: string[];
}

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
  held: boolean;
  wished: boolean;
  /** Steps that invasive plants have spread, each losing points */
  cover: number;
}

/** Same text, same sequence of numbers from 0 to 1. */
export function seededRandom(seed: string): () => number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dailySeed(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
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
      kind: 'critical', phrase: INTERACTION_VERBS[verb].label, providers: [...providers],
    })),
  ];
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
function wishFor(day: number | null, random: () => number, deck: string[], depth: Map<string, number>, atHome: (id: string) => boolean): Wish {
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
  for (let i = 0; ; i++) {
    const wish = make(WISH_KINDS[(first + 2 * i) % WISH_KINDS.length]);
    if (wish) return wish;
  }
}

/** Returns null when the enabled data is too small for a puzzle. */
export function buildBoard(allSpecies: Species[], allSymbiosis: Symbiosis[], region: string, seed: string): Board | null {
  const random = seededRandom(seed);
  const local = allSpecies
    .filter(s => (s.occurrences ?? []).some(o => o.region === region) || s.region === region)
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  const byId = new Map(local.map(s => [s.id, s]));
  // A link to a group ("Milkweeds") is a link to each member.
  const symbiosis = allSymbiosis.map(sym => ({
    ...sym,
    targets: sym.targets
      .flatMap(t => (byId.has(t) ? [t] : local.filter(s => s.taxonomic_group === t).map(s => s.id)))
      .filter(t => t !== sym.source),
  }));

  // A different invader each day, so the same one never comes two days running
  const invadersByDay = local
    .filter(s => s.status === 'i')
    .map(s => ({
      species: s,
      targets: [...new Set(symbiosis.filter(x => x.verb === 'suppresses' && x.source === s.id).flatMap(x => x.targets))]
        .filter(t => byId.has(t) && PLANT_FORMS.has(byId.get(t)!.form) && !byId.get(t)!.status),
    }))
    .filter(i => i.targets.length > 0);
  const firstInvader = dayNumber(seed) ?? Math.floor(random() * invadersByDay.length);
  // Half the list apart, so today's second is not tomorrow's first
  const coming = [...new Set([0, Math.floor(invadersByDay.length / 2)])]
    .flatMap(apart => invadersByDay[(firstInvader + apart) % invadersByDay.length] ?? []);
  const smothered = new Set(coming.flatMap(i => i.targets));
  const setting = SETTINGS[(dayNumber(seed) ?? Math.floor(random() * SETTINGS.length)) % SETTINGS.length];
  const day = dayNumber(seed);
  const possible = SETBACKS_IN[setting.id];
  const setback = SETBACKS[possible[day === null ? Math.floor(random() * possible.length) : Math.floor(day / SETTINGS.length) % possible.length]];
  const between = ([first, last]: readonly [number, number]) => first + Math.floor(random() * (last - first + 1));
  const arrivals = INVADERS_ARRIVE.map(between);
  const setbackStrikes = between(SETBACK_STRIKES);
  const atHome = (id: string) => belongsIn(byId.get(id)!.habitat, setting);

  // The deer are already here, as the herd
  const available = local.filter(s => !s.status && s.id !== DEER);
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

  const shuffle = <T,>(items: T[]) =>
    items.map(item => ({ item, at: random() })).sort((a, b) => a.at - b.at).map(({ item }) => item);

  const chosen = new Set<string>();
  // Adding an animal also adds something for each of its needs, down to the plants.
  const choose = (id: string) => {
    if (chosen.has(id)) return;
    chosen.add(id);
    for (const need of needs.get(id) ?? []) {
      const below = need.providers.filter(p => (depth.get(p) ?? Infinity) < depth.get(id)!);
      if (!below.some(p => chosen.has(p))) choose(shuffle(below)[0]);
    }
  };

  for (const { targets } of coming) shuffle(targets).slice(0, 3).forEach(choose);
  const isHit = (id: string) => !!setback.hits?.(byId.get(id)!);
  shuffle([...plants].filter(isHit)).slice(0, 3).forEach(choose);
  shuffle([...plants].filter(id => DAMAGED_BY_DEER.has(id))).slice(0, 4).forEach(choose);

  // Of three animals drawn at random, take the one with the most links to what is already chosen.
  const linksToChosen = (id: string) => new Set(
    symbiosis.flatMap(x => (x.source === id ? x.targets : x.targets.includes(id) ? [x.source] : [])).filter(o => chosen.has(o)),
  ).size;
  let animals = shuffle([...depth.keys()].filter(id => needs.has(id)));
  while (animals.length > 0 && chosen.size < DECK_SIZE - 4) {
    const id = animals.slice(0, 3).sort((a, b) => linksToChosen(b) - linksToChosen(a))[0];
    choose(id);
    animals = animals.filter(other => other !== id);
  }
  // Fill up with the plants that feed the most animals already chosen.
  const feeds = (plant: string) =>
    [...chosen].filter(id => needs.get(id)?.some(n => n.providers.includes(plant))).length;
  const spare = shuffle([...plants].filter(p => !chosen.has(p))).sort((a, b) => feeds(b) - feeds(a));
  const plantCount = () => [...chosen].filter(id => plants.has(id)).length;
  while (spare.length > 0 && (chosen.size < DECK_SIZE || plantCount() < MIN_PLANTS)) chosen.add(spare.shift()!);
  if (plantCount() < STARTING_PLANTS || chosen.size < DECK_SIZE / 2) return null;

  // One starting plant is always at risk from an invasive plant, so its arrival matters.
  const byUse = [...chosen].filter(id => plants.has(id)).sort((a, b) => feeds(b) - feeds(a));
  const threatenedPlant = byUse.filter(id => smothered.has(id)).slice(0, 1);
  // And one from the setback
  const exposedPlant = threatenedPlant.some(isHit) ? [] : byUse.filter(id => isHit(id) && !smothered.has(id)).slice(0, 1);
  // The rest are plants of this kind of land where possible
  const others = shuffle(byUse.filter(id => !smothered.has(id) && !exposedPlant.includes(id)).sort((a, b) => Number(atHome(b)) - Number(atHome(a))).slice(0, 7));
  const start = [...threatenedPlant, ...exposedPlant, ...others].slice(0, STARTING_PLANTS);
  // Plants and plant eaters tend to turn up first, hunters later.
  const deck = [...chosen]
    .filter(id => !start.includes(id))
    .map(id => ({ id, at: random() + depth.get(id)! * 0.08 }))
    .sort((a, b) => a.at - b.at)
    .map(({ id }) => id);

  const eatenByDeer = new Set(symbiosis.filter(x => x.source === DEER && FOOD_VERBS.has(x.verb)).flatMap(x => x.targets));
  const links = new Map<string, Link>();
  for (const { source, targets, verb } of symbiosis) {
    if (verb === 'suppresses' || !chosen.has(source)) continue;
    for (const target of targets) {
      const key = [source, target].sort().join('|');
      if (chosen.has(target) && !links.has(key)) {
        links.set(key, { from: source, to: target, phrase: INTERACTION_VERBS[verb].label });
      }
    }
  }

  return {
    seed,
    setting,
    speciesById: byId,
    needs: new Map([...needs].filter(([id]) => chosen.has(id)).map(([id, own]) => [
      id, own.map(n => ({ ...n, providers: n.providers.filter(p => chosen.has(p)) })),
    ])),
    links: [...links.values()],
    start,
    deck,
    invaders: coming.map((i, n) => ({ ...i, targets: i.targets.filter(t => chosen.has(t)), arrives: arrivals[n] })),
    setback,
    setbackStrikes,
    herd: STARTING_HERD,
    browsed: new Map([...chosen].filter(id => plants.has(id) && (DAMAGED_BY_DEER.has(id) || eatenByDeer.has(id)))
      .map(id => [id, DAMAGED_BY_DEER.has(id)])),
    wish: wishFor(day, random, deck, depth, atHome),
  };
}

export function startGame(board: Board): GameState {
  const empty: GameState = {
    turn: 0,
    effort: startingEffort(board.level),
    patch: [...board.start],
    row: [],
    deck: board.deck,
    herd: board.herd,
    mostDeer: board.herd,
    culls: 0,
    cover: {},
    regrowing: {},
    strength: Object.fromEntries(board.start.map(id => [id, { dots: ROOTED, grown: 0 }])),
    fenced: [],
    volunteers: 0,
    lost: [],
    isProtected: false,
    held: false,
    wished: false,
    news: [],
  };
  const row = drawCards(board, empty, [], board.deck, ROW_SIZE);
  return { ...empty, row, deck: board.deck.filter(id => !row.includes(id)) };
}

export const isPlant = (species: Species) => PLANT_FORMS.has(species.form);
export const isFungus = (species: Species) => FUNGI_FORMS.has(species.form);
export const isThreatened = (species: Species) => THREATENED.has(species.conservation_status ?? '');
export const isOver = (state: GameState) => state.turn >= TURNS;

export function nameOf(board: Board, id: string): string {
  return getCommonName(board.speciesById.get(id)?.common_name ?? id);
}

export function unmetNeeds(board: Board, patch: string[], id: string): Need[] {
  return (board.needs.get(id) ?? []).filter(need => !need.providers.some(p => patch.includes(p)));
}

export const strengthOf = (state: Pick<GameState, 'strength'>, id: string, strength = state.strength) => strength[id]?.dots ?? 1;

/** Who can feed a newcomer: animals, and plants that have rooted. */
export const feedersIn = (board: Board, state: GameState): string[] =>
  state.patch.filter(id => board.needs.has(id) || strengthOf(state, id) >= ROOTED);

/** Plants here that would feed this newcomer, but have yet to root, and in how many turns they do. */
export function rootingFor(board: Board, state: GameState, id: string): { id: string; turns: number }[] {
  return missingFor(board, state, id).flatMap(n => n.providers).filter(p => state.patch.includes(p))
    .map(p => ({ id: p, turns: turnsToGrow(state, p) })).sort((a, b) => a.turns - b.turns);
}

/** Turns in peace until the next dot. */
export const turnsToGrow = (state: GameState, id: string) => GROWS_IN[strengthOf(state, id) - 1] - (state.strength[id]?.grown ?? 0);

/** The foods of an animal that are here. */
export const foodsOf = (board: Board, patch: string[], id: string) =>
  [...new Set((board.needs.get(id) ?? []).filter(n => n.kind === 'food').flatMap(n => n.providers))].filter(p => patch.includes(p));

/** "Can't live without milkweed" says it all; listing other foods as well would mislead */
export function missingFor(board: Board, state: GameState, id: string): Need[] {
  const unmet = unmetNeeds(board, feedersIn(board, state), id);
  const critical = unmet.filter(need => need.kind === 'critical');
  return critical.length > 0 ? critical : unmet;
}

/** The invasive plant that is here and would smother this species. */
export function blockerOf(board: Board, state: GameState, id: string): Invader | undefined {
  return board.invaders.find(i => state.cover[i.species.id] > 0 && i.targets.includes(id));
}

/** The patch has what this species needs, whatever it costs. */
export function canLive(board: Board, state: GameState, id: string): boolean {
  return !blockerOf(board, state, id) && unmetNeeds(board, feedersIn(board, state), id).length === 0;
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
export function costOf(board: Board, patch: string[], id: string): Cost {
  const isAway = !belongsIn(board.speciesById.get(id)!.habitat, board.setting);
  if (!board.needs.has(id)) {
    const away = isAway ? AWAY_COST.plant : 0;
    return { total: 1 + away, step: 0, extraFood: 0, threatened: false, away };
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
  return state.row.filter(other => other !== id
    && unmetNeeds(board, state.patch, other).length > 0
    && unmetNeeds(board, [...state.patch, id], other).length === 0);
}

export function linksOf(board: Board, patch: string[], id: string): Link[] {
  return board.links.filter(l =>
    (l.from === id && patch.includes(l.to)) || (l.to === id && patch.includes(l.from)));
}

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

export const isKeystone = (board: Board, id: string) => board.speciesById.get(id)!.is_keystone === true;
export const linksToBePillar = (board: Board, id: string) => (isKeystone(board, id) ? KEYSTONE_LINKS : PILLAR_LINKS);

/** The species of a patch that many others are linked to. */
export const pillarsOf = (board: Board, patch: string[]): Set<string> =>
  new Set(patch.filter(id => linksOf(board, patch, id).length >= linksToBePillar(board, id)));

/** The score of a patch by itself, or of a whole game with what else counts. */
export function scoreOf(board: Board, patch: string[], { held = false, wished = false, cover = {} }: Partial<Pick<GameState, 'held' | 'wished' | 'cover'>> = {}): Score {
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
  const spread = Object.values(cover).reduce((sum, c) => sum + c, 0);
  const total = chain + links + pillars * PILLAR_BONUS + threatened * THREATENED_BONUS + (held ? HELD_BONUS : 0) + (wished ? WISH_BONUS : 0) - spread * COVER_POINTS;
  return { species: patch.length, chain, links, pillars, threatened, held, wished, cover: spread, total };
}

/** The wish of this patch in words, and how it is going. */
export function wishOf(board: Board, state: GameState): { text: string; progress: string; met: boolean } | null {
  if (!board.wish) return null;
  const { met, text } = wishProgress(board.wish, {
    patch: state.patch,
    herd: state.herd,
    mostDeer: state.mostDeer,
    culls: state.culls,
    animals: state.patch.filter(id => board.needs.has(id)),
    // Worked out only when asked for: the search below looks at thousands of patches
    get hunters() {
      return [...chainSteps(board, state.patch).values()].filter(step => step >= 2).length;
    },
  });
  return { text: wishText(board.wish, id => nameOf(board, id)), progress: text, met };
}

export const totalOf = (board: Board, state: GameState) => scoreOf(board, state.patch, state).total;

/** The plant that the most animals in the patch rely on. */
function mostUsedPlant(board: Board, patch: string[]): string | null {
  let worst: string | null = null;
  let most = 0;
  for (const id of patch) {
    if (!isPlant(board.speciesById.get(id)!)) continue;
    const reliant = patch.filter(other => board.needs.get(other)?.some(n => n.providers.includes(id))).length;
    if (reliant > most) [worst, most] = [id, reliant];
  }
  return worst;
}

/** The plants the setback would take from this patch, if nothing is done to stop it. */
export function plantsAtRisk(board: Board, patch: string[]): string[] {
  const { hits } = board.setback;
  if (hits) return patch.filter(id => isPlant(board.speciesById.get(id)!) && hits(board.speciesById.get(id)!));
  const plant = mostUsedPlant(board, patch);
  return plant ? [plant] : [];
}

/** The plants that the setback would take for good, as strong as they are now. */
export const setbackTakes = (board: Board, state: GameState): string[] =>
  plantsAtRisk(board, state.patch).filter(id => !board.setback.hits || strengthOf(state, id) <= SETBACK_TAKES);

/** True while the setback is still to come and the player has not stopped it. The guided game has none. */
export const isExposed = (board: Board, state: GameState) => Number.isFinite(board.setbackStrikes) && state.turn < board.setbackStrikes && !state.isProtected;

/** True for a plant that the coming setback is known to take. */
export function wouldBeHit(board: Board, state: GameState, id: string): boolean {
  const species = board.speciesById.get(id)!;
  return isExposed(board, state) && isPlant(species) && !!board.setback.hits?.(species);
}

export const startingEffort = (level: LevelId = 'normal') => Math.round(STARTING_EFFORT * LEVELS[level].effort);
export const effortPerTurn = (level: LevelId = 'normal') => Math.round(EFFORT_PER_TURN * LEVELS[level].effort);
export const incomeOf = (board: Board, state: GameState) => effortPerTurn(board.level) + state.volunteers;

/** What a move costs now, or null when there is nothing for it to do. */
export function priceOf(board: Board, state: GameState, move: Move): number | null {
  switch (move.type) {
    case 'add': return state.row.includes(move.id) && canLive(board, state, move.id) ? costOf(board, state.patch, move.id).total : null;
    case 'pull': return state.cover[move.id] > 0 ? pullCost(state.cover[move.id]) : null;
    case 'fence': return state.patch.includes(move.id) && board.browsed.has(move.id) && !state.fenced.includes(move.id) ? FENCE_COST : null;
    case 'cull': return state.herd > 0 ? CULL_COST : null;
    case 'volunteer': return state.volunteers < MOST_VOLUNTEERS ? VOLUNTEER_COST + state.volunteers * VOLUNTEER_COST_RISES : null;
    case 'protect': return board.setback.protect && isExposed(board, state) ? PROTECT_COST : null;
    case 'swap': return state.row.length > 0 ? SWAP_COST : null;
    case 'end': return 0;
  }
}

export function canDo(board: Board, state: GameState, move: Move): boolean {
  const price = isOver(state) ? null : priceOf(board, state, move);
  return price !== null && price <= state.effort;
}

/** How many plants a herd of this size eats each turn. */
export const appetiteOf = (herd: number) => HERD_EATS.filter(size => herd >= size).length;

/** The plants deer eat at the end of this turn: those they like best first, then the most recently planted. */
export function eatenNext(board: Board, state: GameState): string[] {
  return state.patch
    .filter(id => board.browsed.has(id) && !state.fenced.includes(id))
    .reverse()
    .sort((a, b) => Number(board.browsed.get(b)) - Number(board.browsed.get(a)))
    .slice(0, appetiteOf(state.herd));
}

/** The plants invasive plants smother at the end of this turn: one for each step they have spread. */
export function smotheredNext(board: Board, state: GameState): { id: string; by: Invader }[] {
  return board.invaders.flatMap(by =>
    state.patch.filter(id => by.targets.includes(id)).slice(0, state.cover[by.species.id] ?? 0).map(id => ({ id, by })));
}

/** Who here would have to leave, sooner or later, without these species. */
export function dependOn(board: Board, patch: string[], ids: string[]): string[] {
  let left = patch.filter(p => !ids.includes(p));
  for (;;) {
    const staying = left.filter(p => unmetNeeds(board, left, p).length === 0);
    if (staying.length === left.length) return patch.filter(p => !ids.includes(p) && !left.includes(p));
    left = staying;
  }
}

/** How many plants keep an invasive one out. Where deer are eating, some of the young ones don't make it. */
export const nativesNeeded = (herd: number) => (appetiteOf(herd) > 0 ? 2 : 1);

/** What invasive plants, deer and the setback do at the end of this turn. */
function hitsNext(board: Board, state: GameState): { land: Hit[]; setback: Hit[] } {
  const land = [
    ...smotheredNext(board, state).map(({ id, by }) => ({ id, reason: `was smothered by ${nameOf(board, by.species.id)}`, hurt: `is being smothered by ${nameOf(board, by.species.id)}`, dots: 1 })),
    ...eatenNext(board, state).map(id => ({ id, reason: 'was eaten by deer', hurt: 'was bitten by deer', dots: 1 })),
  ];
  const strikes = state.turn + 1 === board.setbackStrikes && isExposed(board, state);
  return {
    land,
    setback: strikes ? plantsAtRisk(board, state.patch).map(id => ({ id, reason: board.setback.took, hurt: `was hit by the ${board.setback.name.toLowerCase()}`, dots: board.setback.hits ? SETBACK_TAKES : MOST_STRENGTH })) : [],
  };
}

/** Everything that would go at once if these species did, them included. */
export const lossesIf = (board: Board, state: GameState, ids: string[]): Loss[] =>
  weaken(board, { ...state, lost: [] }, ids.map(id => ({ id, reason: '', hurt: '', dots: MOST_STRENGTH }))).lost;

/** The patch after the end of this turn, before anything grows, if nothing more is done. */
export function afterHits(board: Board, state: GameState): GameState {
  const { land, setback } = hitsNext(board, state);
  return weaken(board, { ...state, lost: [] }, [...land, ...setback]);
}

/** Everything that goes when this turn ends, and why, if nothing more is done about it. */
export const lossesNext = (board: Board, state: GameState): Loss[] => afterHits(board, state).lost;
/** Animals that still stay when this turn ends, but without what they live on. */
export function hungryNext(board: Board, state: GameState): string[] {
  const { patch } = afterHits(board, state);
  return patch.filter(id => unmetNeeds(board, patch, id).length > 0);
}
export const lostNext = (board: Board, state: GameState): string[] => lossesNext(board, state).map(l => l.id);

/** What happens to a species at the end of a turn, and how many dots of strength it takes. */
interface Hit {
  id: string;
  dots: number;
  /** Said when it goes, and when it only gets weaker */
  reason: string;
  hurt: string;
}

const listed = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]);

/**
 * Take strength from species. One with none left goes. An animal without something it needs loses a dot
 * a turn, so a settled one has time to be helped, and a new one leaves at once. That can reach further up.
 */
function weaken(board: Board, state: GameState, hits: Hit[]): GameState {
  const strength = { ...state.strength };
  const lost = [...state.lost];
  const news = [...state.news];
  let patch = state.patch;
  /** True when it is still there */
  const take = (id: string, dots: number, reason: string, after?: string[]) => {
    const left = strengthOf(state, id, strength) - dots;
    if (left > 0) {
      strength[id] = { dots: left, grown: 0, missing: after };
      return true;
    }
    lost.push({ id, reason, after });
    patch = patch.filter(p => p !== id);
    delete strength[id];
    return false;
  };
  // Deer and an invasive plant can take the same plant in one turn
  for (const id of new Set(hits.map(h => h.id))) {
    const own = hits.filter(h => h.id === id);
    const stays = take(id, own.reduce((sum, h) => sum + h.dots, 0), own[0].reason);
    if (stays) news.push(`${nameOf(board, id)} ${listed(own.map(h => h.hurt))}, and has ${strength[id].dots} of ${MOST_STRENGTH} dots left.`);
  }
  const hungry = new Set<string>();
  for (;;) {
    const present = patch;
    const starving = present.filter(id => !hungry.has(id) && unmetNeeds(board, present, id).length > 0);
    if (starving.length === 0) break;
    for (const id of starving) {
      hungry.add(id);
      const [need] = unmetNeeds(board, present, id);
      // Say who it depended on, or a long chain of losses looks like it came from nowhere
      const now = need.providers.filter(p => state.patch.includes(p));
      const after = now.length > 0 ? now : (state.strength[id]?.missing ?? []);
      const names = listed(after.map(p => nameOf(board, p)));
      const stays = take(id, 1, need.kind === 'food' ? `left: ${names} ${after.length > 1 ? 'were' : 'was'} its last food here` : `left: it ${need.phrase} ${names}`, after);
      if (stays) news.push(`${nameOf(board, id)} ${need.kind === 'food' ? 'has nothing to eat' : `${need.phrase} ${names}`} and gets weaker: ${strength[id].dots} of ${MOST_STRENGTH} dots left.`);
    }
  }
  return { ...state, patch, lost, news, strength, fenced: state.fenced.filter(id => patch.includes(id)) };
}

/** Whatever was left in peace grows: plants by themselves, animals when they have more than one food. */
function grow(board: Board, before: GameState, state: GameState): GameState {
  const strength = { ...state.strength };
  const rooted: string[] = [];
  for (const id of state.patch) {
    const dots = strengthOf(state, id);
    if (dots >= MOST_STRENGTH || dots < strengthOf(before, id)) continue;
    if (board.needs.has(id) && (unmetNeeds(board, state.patch, id).length > 0 || foodsOf(board, state.patch, id).length < 2)) continue;
    const grown = (strength[id]?.grown ?? 0) + 1;
    const done = grown >= GROWS_IN[dots - 1];
    strength[id] = done ? { dots: dots + 1, grown: 0 } : { dots, grown };
    if (done && dots + 1 === ROOTED && !board.needs.has(id)) rooted.push(nameOf(board, id));
  }
  const news = rooted.length > 0 ? [...state.news, `${listed(rooted)} ${rooted.length === 1 ? 'has' : 'have'} rooted and can feed newcomers.`] : state.news;
  return { ...state, strength, news };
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
  while (drawn.length < count) {
    const left = pile.filter(id => !drawn.includes(id));
    if (left.length === 0) break;
    const missing = MIN_CHOICES - [...kept, ...drawn].filter(playable).length;
    const reach = missing >= count - drawn.length ? left.find(playable) : undefined;
    drawn.push(reach ?? left[0]);
  }
  return drawn;
}

export function play(board: Board, state: GameState, move: Move): GameState {
  if (!canDo(board, state, move)) return state;
  if (move.type === 'end') return endTurn(board, state);
  const next: GameState = { ...state, news: [], effort: state.effort - priceOf(board, state, move)! };
  switch (move.type) {
    case 'add': {
      next.patch = [...state.patch, move.id];
      next.strength = { ...state.strength, [move.id]: { dots: 1, grown: 0 } };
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
      const pile = [...state.deck, ...state.row];
      next.row = drawCards(board, next, [], pile, ROW_SIZE);
      next.deck = pile.filter(id => !next.row.includes(id));
      break;
    }
    case 'pull':
      next.cover = Object.fromEntries(Object.entries(state.cover).filter(([id]) => id !== move.id));
      next.regrowing = { ...state.regrowing, [move.id]: { back: state.turn + REGROWS_AFTER, planted: 0 } };
      break;
    case 'fence': next.fenced = [...state.fenced, move.id]; break;
    case 'cull':
      next.herd = Math.max(0, state.herd - CULL_SIZE);
      next.culls = state.culls + 1;
      break;
    case 'volunteer': next.volunteers = state.volunteers + 1; break;
    case 'protect': next.isProtected = true; break;
  }
  return next;
}

/** What the land does once the player is done: deer eat, invasive plants spread, and what is coming comes. */
function endTurn(board: Board, state: GameState): GameState {
  let next: GameState = { ...state, news: [], turn: state.turn + 1, effort: state.effort + incomeOf(board, state) };
  const { land, setback } = hitsNext(board, state);
  next = weaken(board, next, [...land, ...setback]);

  next.cover = Object.fromEntries(Object.entries(state.cover).map(([id, c]) => [id, Math.min(MOST_COVER, c + 1)]));
  for (const { species, arrives } of board.invaders) {
    if (next.turn !== arrives) continue;
    next.cover[species.id] = 1;
    next.news = [...next.news, `${nameOf(board, species.id)} has invaded your patch.`];
  }
  next.regrowing = {};
  for (const [id, growth] of Object.entries(state.regrowing)) {
    if (growth.planted >= nativesNeeded(state.herd)) {
      next.news = [...next.news, `Native plants took the place of ${nameOf(board, id)}, so it won't be back.`];
    } else if (next.turn >= growth.back) {
      next.cover[id] = 1;
      next.news = [...next.news, `${nameOf(board, id)} grew back, because too little was planted in its place.`];
    } else {
      next.regrowing[id] = growth;
    }
  }
  if (next.turn % HERD_GROWS_EVERY === 0 && next.herd < MOST_DEER) next.herd += 1;

  if (next.turn === board.setbackStrikes && next.isProtected) {
    next.news = [...next.news, `${board.setback.name} came, and did no harm.`];
  } else if (next.turn === board.setbackStrikes) {
    // Judged by the animals that still have what they need, against how it would have been without the setback
    const animals = (patch: string[]) => patch.filter(id => board.needs.has(id) && unmetNeeds(board, patch, id).length === 0).length;
    const before = animals(weaken(board, state, land).patch);
    // The blight always kills its plant, so that one doesn't count
    const spared = !board.setback.hits || !setback.some(h => !next.patch.includes(h.id));
    if (before > 0 && spared && animals(next.patch) === before) {
      next = { ...next, held: true };
    } else if (before > 0) {
      next = { ...next, news: [...next.news, `${board.setback.name} came and took something with it, so there is no ${HELD_BONUS}-point bonus.`] };
    }
  }
  next = grow(board, state, next);
  next.mostDeer = Math.max(state.mostDeer, next.herd);
  return isOver(next) ? { ...next, wished: wishOf(board, next)?.met ?? false } : next;
}

export interface Goal {
  best: number;
  /** How that best game ended */
  end: GameState;
  stars: number[];
}

/** The species in danger, and from what. Why, and what helps, is in risks.ts. */
export function dangersOf(board: Board, state: GameState): Map<string, { icon: string; text: string }> {
  if (isOver(state)) return new Map();
  return new Map<string, { icon: string; text: string }>([
    ...(isExposed(board, state) ? setbackTakes(board, state) : []).map(id => [id, { icon: board.setback.icon, text: `at risk from: ${board.setback.name}` }] as const),
    ...hungryNext(board, state).map(id => [id, { icon: '🍽️', text: 'will have nothing to eat and get weaker' }] as const),
    ...lossesNext(board, state).filter(l => l.after).map(l => [l.id, { icon: '⚠️', text: 'will leave when this turn ends' }] as const),
    ...eatenNext(board, state).map(id => [id, { icon: '🦌', text: strengthOf(state, id) > 1 ? 'deer will bite it this turn' : 'deer will eat it this turn' }] as const),
    ...smotheredNext(board, state).map(({ id }) => [id, { icon: '🥀', text: 'being smothered' }] as const),
  ]);
}

/** Every move that can be paid for now. */
export function movesFrom(board: Board, state: GameState): Move[] {
  const all: Move[] = [
    ...state.row.map((id): Move => ({ type: 'add', id })),
    ...board.invaders.map((i): Move => ({ type: 'pull', id: i.species.id })),
    ...eatenNext(board, state).map((id): Move => ({ type: 'fence', id })),
    { type: 'cull' }, { type: 'volunteer' }, { type: 'protect' }, { type: 'swap' },
  ];
  return all.filter(move => canDo(board, state, move));
}

/** Points, and what the state of the land is likely to bring in or cost in the turns left. */
function promise(board: Board, state: GameState, total: number): number {
  const left = TURNS - state.turn;
  const wish = wishOf(board, state)?.met && left > 0 ? WISH_BONUS * 0.8 : 0;
  return total + wish + Math.min(left * 2, state.effort) * 0.8 + state.volunteers * left * 0.9 - Math.max(0, state.herd - 1) * Math.min(left, 6) * 0.35;
}

/** Actions in one turn that the search looks at */
const MOST_ACTIONS = 5;

/** A strong way to play on from here, found by keeping the most promising games after every action. */
export function bestGame(board: Board, from: GameState, width: number): GameState {
  type Entry = { state: GameState; worth: number };
  const best = (entries: Iterable<Entry>, count: number) => [...entries].sort((a, b) => b.worth - a.worth).slice(0, count);
  const keyOf = (s: GameState) => [[...s.patch].sort(), s.row, s.effort, s.herd, Object.entries(s.cover), JSON.stringify(s.regrowing), Object.keys(s.strength).sort().map(id => `${s.strength[id].dots}${s.strength[id].grown}`).join(), s.fenced, s.volunteers, s.isProtected, s.held, wishOf(board, s)?.met].join('|');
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
          if (move.type === 'cull' && board.wish?.kind === 'no_cull') continue;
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

/**
 * The same puzzle with more or less effort. With more, the stars stay where they are, so they are easier
 * to reach. With less they come down to what that much effort can do, or some days they'd be out of reach.
 */
export function atLevel(puzzle: Puzzle, level: LevelId): Puzzle {
  if (level === 'normal') return puzzle;
  const board = { ...puzzle.board, level, seed: `${puzzle.board.seed}~${level}` };
  // With little effort good games are few, and a narrow search misses them
  const goal = goalFor(board, level === 'hard' ? 24 : undefined);
  return { board, goal: { ...goal, stars: goal.stars.map((needed, i) => Math.min(needed, puzzle.goal.stars[i])) } };
}

const MIN_BEST = 60;
const MAX_CASUAL_SHARE = 0.35;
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
export function buildPuzzle(allSpecies: Species[], allSymbiosis: Symbiosis[], region: string, seed: string): Puzzle | null {
  const rank = ({ best, end }: Goal) => best + (end.wished ? 1000 : 0);
  let fallback: Puzzle | null = null;
  for (let deal = 0; deal < PUZZLE_TRIES; deal++) {
    const board = buildBoard(allSpecies, allSymbiosis, region, deal === 0 ? seed : `${seed}/${deal}`);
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
