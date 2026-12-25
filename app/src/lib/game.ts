import { INTERACTION_VERBS } from '../../../pack-tools/lib/interactions';
import type { InteractionVerb } from '../../../pack-tools/lib/interactions';
import type { Species, Symbiosis } from '../types';
import { FUNGI_FORMS, PLANT_FORMS } from './designTokens';
import { getCommonName } from './labels';

/**
 * Build a Patch: add species one turn at a time. Plants can always be added; an animal stays only
 * while something it needs is in the patch. Everything here is worked out from the dataset.
 */

export const TURNS = 10;
export const ROW_SIZE = 5;
export const INVADER_ARRIVES = 4;
export const BLIGHT_STRIKES = 8;
const STARTING_PLANTS = 3;
const DECK_SIZE = 30;
const MIN_PLANTS = 12;
const THREATENED = new Set(['VU', 'EN', 'CR']);
export const THREATENED_BONUS = 2;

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
  speciesById: Map<string, Species>;
  needs: Map<string, Need[]>;
  /** One link per pair of species */
  links: Link[];
  start: string[];
  deck: string[];
  invader: { species: Species; targets: string[] } | null;
}

export interface GameState {
  /** Turns already played */
  turn: number;
  patch: string[];
  row: string[];
  deck: string[];
  invaderPresent: boolean;
  lost: { id: string; reason: string }[];
  /** What happened in the last turn */
  news: string[];
}

export type Move = { type: 'add'; id: string } | { type: 'swap' } | { type: 'pull' };

export interface Score { total: number; species: number; links: number; threatened: number }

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

  const plants = new Set(local.filter(s => PLANT_FORMS.has(s.form) && !s.status).map(s => s.id));
  const needs = new Map<string, Need[]>();
  for (const s of local) {
    if (PLANT_FORMS.has(s.form) || s.status) continue;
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

  const invaders = shuffle(
    local
      .filter(s => s.status === 'i')
      .map(s => ({
        species: s,
        targets: [...new Set(symbiosis.filter(x => x.verb === 'suppresses' && x.source === s.id).flatMap(x => x.targets))]
          .filter(t => plants.has(t)),
      }))
      .filter(i => i.targets.length > 0),
  );
  const invader = invaders[0] ?? null;
  if (invader) shuffle(invader.targets).slice(0, 3).forEach(choose);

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

  const invaderTargets = new Set(invader?.targets);
  // One starting plant is always at risk from the invader, so its arrival matters.
  const byUse = [...chosen].filter(id => plants.has(id)).sort((a, b) => feeds(b) - feeds(a));
  const threatenedPlant = byUse.filter(id => invaderTargets.has(id)).slice(0, 1);
  const others = shuffle(byUse.filter(id => !invaderTargets.has(id)).slice(0, 7));
  const start = [...threatenedPlant, ...others].slice(0, STARTING_PLANTS);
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
    speciesById: byId,
    needs: new Map([...needs].filter(([id]) => chosen.has(id)).map(([id, own]) => [
      id, own.map(n => ({ ...n, providers: n.providers.filter(p => chosen.has(p)) })),
    ])),
    links: [...links.values()],
    start,
    deck,
    invader: invader && { ...invader, targets: invader.targets.filter(t => chosen.has(t)) },
  };
}

export function startGame(board: Board): GameState {
  return {
    turn: 0,
    patch: [...board.start],
    row: board.deck.slice(0, ROW_SIZE),
    deck: board.deck.slice(ROW_SIZE),
    invaderPresent: false,
    lost: [],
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

/** True when the invasive plant is here and would smother this species. */
export function isBlocked(board: Board, state: GameState, id: string): boolean {
  return state.invaderPresent && !!board.invader?.targets.includes(id);
}

export function canAdd(board: Board, state: GameState, id: string): boolean {
  return !isOver(state) && state.row.includes(id) && !isBlocked(board, state, id)
    && unmetNeeds(board, state.patch, id).length === 0;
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

export function scoreOf(board: Board, patch: string[]): Score {
  const here = new Set(patch);
  const links = board.links.filter(l => here.has(l.from) && here.has(l.to)).length;
  const threatened = patch.filter(id => isThreatened(board.speciesById.get(id)!)).length;
  return { species: patch.length, links, threatened, total: patch.length + links + threatened * THREATENED_BONUS };
}

/** The plant that the most animals in the patch rely on: the one the blight will take. */
export function plantAtRisk(board: Board, patch: string[]): string | null {
  let worst: string | null = null;
  let most = 0;
  for (const id of patch) {
    if (!isPlant(board.speciesById.get(id)!)) continue;
    const reliant = patch.filter(other => board.needs.get(other)?.some(n => n.providers.includes(id))).length;
    if (reliant > most) [worst, most] = [id, reliant];
  }
  return worst;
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
  const news = lost.slice(state.lost.length).map(l => `${nameOf(board, l.id)} ${l.reason}.`);
  return { ...state, patch, lost, news: [...state.news, ...news] };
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

export function play(board: Board, state: GameState, move: Move): GameState {
  if (isOver(state)) return state;
  let next: GameState = { ...state, news: [] };

  if (move.type === 'add') {
    if (!canAdd(board, state, move.id)) return state;
    next.patch = [...state.patch, move.id];
    // The new card takes the place of the old one, so the rest of the row stays put.
    next.row = state.row.flatMap(id => (id === move.id ? state.deck.slice(0, 1) : [id]));
    next.deck = state.deck.slice(1);
    const gained = linksOf(board, state.patch, move.id);
    next.news = [
      `${nameOf(board, move.id)} joined the patch.`,
      ...gained.map(l => `${nameOf(board, l.from)} ${l.phrase} ${nameOf(board, l.to)}.`),
    ];
  } else if (move.type === 'swap') {
    const pile = [...state.deck, ...state.row];
    next.row = pile.slice(0, ROW_SIZE);
    next.deck = pile.slice(ROW_SIZE);
  } else {
    if (!state.invaderPresent) return state;
    next.invaderPresent = false;
    next.news = [`You pulled out the ${nameOf(board, board.invader!.species.id)}.`];
  }

  next.turn = state.turn + 1;
  if (next.invaderPresent && board.invader) {
    const smothered = next.patch.filter(id => board.invader!.targets.includes(id));
    if (smothered.length > 0) {
      next = removeFrom(board, next, smothered, `was smothered by ${nameOf(board, board.invader.species.id)}`);
    }
  }
  if (next.turn === INVADER_ARRIVES && board.invader) {
    next.invaderPresent = true;
    next.news = [...next.news, `${nameOf(board, board.invader.species.id)} has invaded your patch.`];
  }
  if (next.turn === BLIGHT_STRIKES) {
    const target = plantAtRisk(board, next.patch);
    if (target) next = removeFrom(board, next, [target], 'was killed by the blight');
  }
  return next;
}
