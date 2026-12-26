import { INTERACTION_VERBS } from '../../../pack-tools/lib/interactions';
import type { InteractionVerb } from '../../../pack-tools/lib/interactions';
import type { Species, Symbiosis } from '../types';
import { FUNGI_FORMS, PLANT_FORMS } from './designTokens';
import { getCommonName } from './labels';
import { SETTINGS, belongsIn } from './settings';
import type { Setting } from './settings';
import { SETBACKS, SETBACKS_IN } from './setbacks';
import type { Setback } from './setbacks';

/**
 * Build a Patch: add species one turn at a time, each for some effort. An animal stays only while
 * something it needs is in the patch. Everything here is worked out from the dataset. The rules and the
 * reasons for them are in docs/game-design.md: keep it in step with this file.
 *
 * The points were tuned by simulation: a player who thinks a few turns ahead scores about
 * half as much again as one who adds species at random.
 */

export const TURNS = 14;
export const ROW_SIZE = 5;
/** The first and last turn after which each can come. Always at least two turns apart, so there is time to prepare */
export const INVADER_ARRIVES = [4, 6] as const;
export const SETBACK_STRIKES = [10, 12] as const;
/** Effort to stop a flood, a drought or the deer. It uses a turn as well */
export const PROTECT_COST = 3;
const STARTING_PLANTS = 3;
const DECK_SIZE = 32;
const MIN_PLANTS = 12;
/** Playable cards the row should offer whenever the deck still has them */
const MIN_CHOICES = 2;
/** Effort in hand on the first turn, and gained with each turn after it */
export const STARTING_EFFORT = 4;
export const EFFORT_PER_TURN = 3;
/** Extra effort for each step above the plants */
export const COST_PER_STEP = 2;
const LEAST_ANIMAL_COST = 2;
/** Extra effort for a species that belongs in another kind of land */
export const AWAY_COST = { plant: 1, animal: 3 };
const THREATENED = new Set(['VU', 'EN', 'CR']);
export const THREATENED_BONUS = 2;
export const HELD_BONUS = 10;
/** Points for a plant, a plant eater, a hunter, and a hunter of hunters */
export const STEP_POINTS = [0, 2, 5, 9];
/** Share of the best score found that earns one, two and three stars */
const STAR_SHARES = [0.3, 0.55, 0.8];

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
  /** The kind of land the patch is on */
  setting: Setting;
  speciesById: Map<string, Species>;
  needs: Map<string, Need[]>;
  /** One link per pair of species */
  links: Link[];
  start: string[];
  deck: string[];
  /** The invasive plant arrives after this many turns */
  invaderArrives: number;
  setback: Setback;
  /** And the setback comes after this many */
  setbackStrikes: number;
  invader: { species: Species; targets: string[] } | null;
}

export interface GameState {
  /** Turns already played */
  turn: number;
  /** What there is to spend on new species */
  effort: number;
  patch: string[];
  row: string[];
  deck: string[];
  invaderPresent: boolean;
  lost: { id: string; reason: string }[];
  /** The player has paid to stop the setback */
  isProtected: boolean;
  /** The setback struck, nothing was done to stop it, and no animal left */
  held: boolean;
  /** The events of the last turn. What it did to the score is worked out in points.ts */
  news: string[];
}

export type Move = { type: 'add'; id: string } | { type: 'swap' } | { type: 'pull' } | { type: 'wait' } | { type: 'protect' };

export interface Score {
  total: number;
  species: number;
  /** Points for each species' step in its food chain */
  chain: number;
  links: number;
  threatened: number;
  held: boolean;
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
  const invader = invadersByDay[(dayNumber(seed) ?? Math.floor(random() * invadersByDay.length)) % invadersByDay.length] ?? null;
  const smothered = new Set(invader?.targets);
  const setting = SETTINGS[(dayNumber(seed) ?? Math.floor(random() * SETTINGS.length)) % SETTINGS.length];
  const day = dayNumber(seed);
  const possible = SETBACKS_IN[setting.id];
  const setback = SETBACKS[possible[day === null ? Math.floor(random() * possible.length) : Math.floor(day / SETTINGS.length) % possible.length]];
  const between = ([first, last]: readonly [number, number]) => first + Math.floor(random() * (last - first + 1));
  const invaderArrives = between(INVADER_ARRIVES);
  const setbackStrikes = between(SETBACK_STRIKES);
  const atHome = (id: string) => belongsIn(byId.get(id)!.habitat, setting);

  const available = local.filter(s => !s.status);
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

  if (invader) shuffle(invader.targets).slice(0, 3).forEach(choose);
  const isHit = (id: string) => !!setback.hits?.(byId.get(id)!);
  shuffle([...plants].filter(isHit)).slice(0, 3).forEach(choose);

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

  // One starting plant is always at risk from the invader, so its arrival matters.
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
    invaderArrives,
    setback,
    setbackStrikes,
    invader: invader && { ...invader, targets: invader.targets.filter(t => chosen.has(t)) },
  };
}

export function startGame(board: Board): GameState {
  const empty = { turn: 0, effort: STARTING_EFFORT, patch: [...board.start], invaderPresent: false } as GameState;
  const row = drawCards(board, empty, [], board.deck, ROW_SIZE);
  return {
    turn: 0,
    effort: STARTING_EFFORT,
    patch: [...board.start],
    row,
    deck: board.deck.filter(id => !row.includes(id)),
    invaderPresent: false,
    lost: [],
    isProtected: false,
    held: false,
    news: [],
  };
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

/** "Can't live without milkweed" says it all; listing other foods as well would mislead */
export function missingFor(board: Board, state: GameState, id: string): Need[] {
  const unmet = unmetNeeds(board, state.patch, id);
  const critical = unmet.filter(need => need.kind === 'critical');
  return critical.length > 0 ? critical : unmet;
}

/** True when the invasive plant is here and would smother this species. */
export function isBlocked(board: Board, state: GameState, id: string): boolean {
  return state.invaderPresent && !!board.invader?.targets.includes(id);
}

/** The patch has what this species needs, whatever it costs. */
export function canLive(board: Board, state: GameState, id: string): boolean {
  return !isBlocked(board, state, id) && unmetNeeds(board, state.patch, id).length === 0;
}

export function canAdd(board: Board, state: GameState, id: string): boolean {
  return !isOver(state) && state.row.includes(id) && canLive(board, state, id) && costOf(board, state.patch, id).total <= state.effort;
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

export function scoreOf(board: Board, patch: string[], held = false): Score {
  const here = new Set(patch);
  const links = board.links.filter(l => here.has(l.from) && here.has(l.to)).length;
  const threatened = patch.filter(id => isThreatened(board.speciesById.get(id)!)).length;
  const chain = [...chainSteps(board, patch).values()].reduce((sum, step) => sum + STEP_POINTS[step], 0);
  const total = chain + links + threatened * THREATENED_BONUS + (held ? HELD_BONUS : 0);
  return { species: patch.length, chain, links, threatened, held, total };
}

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

/** True while the setback is still to come and the player has not stopped it. */
export const isExposed = (board: Board, state: GameState) => state.turn < board.setbackStrikes && !state.isProtected;

/** True for a plant that the coming setback is known to take. */
export function wouldBeHit(board: Board, state: GameState, id: string): boolean {
  const species = board.speciesById.get(id)!;
  return isExposed(board, state) && isPlant(species) && !!board.setback.hits?.(species);
}

export function canProtect(board: Board, state: GameState): boolean {
  return !isOver(state) && !!board.setback.protect && isExposed(board, state) && state.effort >= PROTECT_COST;
}

/** Remove species, then every animal left without something it needs, and so on. */
function removeFrom(board: Board, state: GameState, ids: string[], reason: string): GameState {
  const lost = [...state.lost];
  let patch = state.patch;
  const drop = (id: string, why: string) => {
    lost.push({ id, reason: why });
    patch = patch.filter(p => p !== id);
  };
  ids.forEach(id => drop(id, reason));
  for (;;) {
    const present = patch;
    const leaving = present.filter(id => unmetNeeds(board, present, id).length > 0);
    if (leaving.length === 0) break;
    for (const id of leaving) {
      const [need] = unmetNeeds(board, present, id);
      drop(id, need.kind === 'food' ? 'left: nothing here for it to eat' : `left: it ${need.phrase} something that is gone`);
    }
  }
  return { ...state, patch, lost };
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
  if (isOver(state)) return state;
  let next: GameState = { ...state, news: [] };

  if (move.type === 'add') {
    if (!canAdd(board, state, move.id)) return state;
    next.patch = [...state.patch, move.id];
    next.effort = state.effort - costOf(board, state.patch, move.id).total;
    // The new card takes the place of the old one, so the rest of the row stays put.
    const kept = state.row.filter(id => id !== move.id);
    const [card] = drawCards(board, next, kept, state.deck, 1);
    next.row = state.row.flatMap(id => (id !== move.id ? [id] : card ? [card] : []));
    next.deck = state.deck.filter(id => id !== card);
  } else if (move.type === 'swap') {
    const pile = [...state.deck, ...state.row];
    const drawn = drawCards(board, next, [], pile, ROW_SIZE);
    next.row = drawn;
    next.deck = pile.filter(id => !drawn.includes(id));
  } else if (move.type === 'pull') {
    if (!state.invaderPresent) return state;
    next.invaderPresent = false;
    next.news = ['Your plants can breathe again.'];
  } else if (move.type === 'protect') {
    if (!canProtect(board, state)) return state;
    next.isProtected = true;
    next.effort = state.effort - PROTECT_COST;
    next.news = [board.setback.protect!.done];
  }

  next.turn = state.turn + 1;
  next.effort += EFFORT_PER_TURN;
  if (next.invaderPresent && board.invader) {
    const smothered = next.patch.filter(id => board.invader!.targets.includes(id));
    if (smothered.length > 0) {
      next = removeFrom(board, next, smothered, `was smothered by ${nameOf(board, board.invader.species.id)}`);
    }
  }
  if (next.turn === board.invaderArrives && board.invader) {
    next.invaderPresent = true;
    next.news = [...next.news, `${nameOf(board, board.invader.species.id)} has invaded your patch.`];
  }
  if (next.turn === board.setbackStrikes && next.isProtected) {
    next.news = [...next.news, `${board.setback.name} came, and did no harm.`];
  } else if (next.turn === board.setbackStrikes) {
    const animals = (patch: string[]) => patch.filter(id => board.needs.has(id)).length;
    const before = animals(next.patch);
    next = removeFrom(board, next, plantsAtRisk(board, next.patch), board.setback.took);
    if (before > 0 && animals(next.patch) === before) {
      next = { ...next, held: true };
    } else if (before > 0) {
      next = { ...next, news: [...next.news, `${board.setback.name} came and an animal had to leave, so there is no ${HELD_BONUS}-point bonus.`] };
    }
  }
  return next;
}

export interface Goal {
  best: number;
  /** Where the points of that best game came from */
  bestScore: Score;
  stars: number[];
}

/**
 * A strong score for this puzzle, found by trying the most promising lines of play, and the scores
 * that earn each star. The search sees the whole deck, which a player cannot, so stars ask for less.
 */
export function goalFor(board: Board, width = 40): Goal {
  let games = [startGame(board)];
  for (let turn = 0; turn < TURNS; turn++) {
    const next = new Map<string, { state: GameState; total: number }>();
    for (const state of games) {
      const moves: Move[] = state.row.filter(id => canAdd(board, state, id)).map(id => ({ type: 'add', id }));
      moves.push({ type: 'swap' }, { type: 'wait' });
      if (state.invaderPresent) moves.push({ type: 'pull' });
      if (canProtect(board, state)) moves.push({ type: 'protect' });
      for (const move of moves) {
        const after = play(board, state, move);
        const key = [[...after.patch].sort(), after.row, after.effort, after.invaderPresent, after.isProtected, after.held].join('|');
        if (!next.has(key)) next.set(key, { state: after, total: scoreOf(board, after.patch, after.held).total });
      }
    }
    games = [...next.values()].sort((a, b) => b.total - a.total).slice(0, width).map(n => n.state);
  }
  const bestScore = scoreOf(board, games[0].patch, games[0].held);
  const best = bestScore.total;
  return { best, bestScore, stars: STAR_SHARES.map(share => Math.max(1, Math.round(best * share))) };
}

export const starsFor = (goal: Goal, total: number) => goal.stars.filter(needed => total >= needed).length;

export interface Puzzle { board: Board; goal: Goal }

const MIN_BEST = 36;
const MAX_CASUAL_SHARE = 0.5;
const CASUAL_GAMES = 8;
const PUZZLE_TRIES = 24;

/** The average score of someone who adds whatever fits. */
function casualScore(board: Board): number {
  const random = seededRandom(`${board.seed}/casual`);
  let sum = 0;
  for (let i = 0; i < CASUAL_GAMES; i++) {
    let state = startGame(board);
    while (!isOver(state)) {
      const open = state.row.filter(id => canAdd(board, state, id));
      state = play(board, state, open.length > 0 ? { type: 'add', id: open[Math.floor(random() * open.length)] } : { type: 'swap' });
    }
    sum += scoreOf(board, state.patch, state.held).total;
  }
  return sum / CASUAL_GAMES;
}

/**
 * The puzzle for a seed. Some deals are thin or play themselves, so deal again until good choices
 * pay off. Settles for the deal with the highest best score when the enabled data can't do better.
 */
export function buildPuzzle(allSpecies: Species[], allSymbiosis: Symbiosis[], region: string, seed: string): Puzzle | null {
  let fallback: Puzzle | null = null;
  for (let deal = 0; deal < PUZZLE_TRIES; deal++) {
    const board = buildBoard(allSpecies, allSymbiosis, region, deal === 0 ? seed : `${seed}/${deal}`);
    if (!board) return null;
    const puzzle = { board: { ...board, seed }, goal: goalFor(board) };
    if (puzzle.goal.best >= MIN_BEST && casualScore(board) <= puzzle.goal.best * MAX_CASUAL_SHARE) return puzzle;
    if (!fallback || puzzle.goal.best > fallback.goal.best) fallback = puzzle;
  }
  return fallback;
}
