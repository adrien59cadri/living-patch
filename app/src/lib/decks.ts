import { VALLEY } from './stepBack';
import { plainSeed, WEATHER } from './pondWeather';
import type { Deck, Species, Start, Symbiosis } from '../types';
import { INTERACTION_VERBS } from '../../../pack-tools/lib/interactions';
import { LONG_RULES, buildBoard, buildPuzzle, deckWeb } from './game';
import type { Board, Help, Puzzle } from './game';
import { ALONE_SINCE } from './gameStorage';
import { regionsOf, viewInRegion } from './occurrences';

/*
 * A game is always played with one deck: the species of one place, however much data is loaded.
 * Decks come from the packs, so turning on a pack in Settings is what makes its places available.
 */

/** Its games keep the plain date as their seed, as they had before there could be other decks */
const FIRST_DECK = 'pennypack';

export const speciesIn = (deck: Deck, species: Species[]): Species[] => {
  const recorded = new Set(deck.species);
  return species.filter(s => recorded.has(s.id) && regionsOf(s).includes(deck.region)).map(s => viewInRegion(s, deck.region));
};

/** The links a game with these rules was dealt from. Older ones keep theirs, or saved games would no longer play. */
function linksAt(deck: Deck, symbiosis: Symbiosis[], rules: number): Symbiosis[] {
  const old = (deck.old_links ?? []).filter(o => rules <= o.until_rules);
  if (old.length === 0) return symbiosis;
  const notYet = new Set(old.flatMap(o => o.not_yet));
  return [
    ...symbiosis.filter(s => !notYet.has(`${s.source} ${s.verb} ${s.targets.join(',')}`)),
    ...old.flatMap(o => o.links).map(link => ({ ...link, notes: '', type: INTERACTION_VERBS[link.verb].category })),
  ];
}

/** The species a game with these rules was dealt from: newer ones would deal a saved game differently */
function speciesAt(deck: Deck, species: Species[], rules: number): Species[] {
  const notYet = new Set(deck.added?.filter(a => rules < a.rules).flatMap(a => a.species));
  return speciesIn(deck, species).filter(s => !notYet.has(s.id));
}

/** Links recorded in the deck's region, in an order that does not depend on which packs are loaded. */
function linksIn(deck: Deck, symbiosis: Symbiosis[]): Symbiosis[] {
  const key = (s: Symbiosis) => [s.source, s.verb, ...[...s.targets].sort()].join('|');
  return symbiosis
    .filter(s => !s.regions || s.regions.includes(deck.region))
    .map(s => ({ s, key: key(s) }))
    .sort((a, b) => (a.key < b.key ? -1 : 1))
    .map(({ s }) => s);
}

/**
 * How a game with this seed began, when not in the usual way. It is part of the seed ("long-abc12~flood"), so whatever
 * keeps or copies a game keeps it too: saved games, short codes, and the patches on the map
 */
export const startOf = (deck: Deck, seed: string): Start | undefined => deck.starts?.find(s => seed.endsWith(`~${s.id}`));

/** A game without an end, played with more of the deck. Since rules 21 it stands alone, so no stream or road leads out of it */
export function longGameIn(deck: Deck, species: Species[], symbiosis: Symbiosis[], seed: string, rules = LONG_RULES, linksOf = rules, help?: Help): Board | null {
  const board = endlessGameIn(deck, species, symbiosis, seed, rules, linksOf, help);
  return board && (rules >= ALONE_SINCE ? { ...board, opens: undefined, roads: undefined, standsAlone: true } : board);
}

function endlessGameIn(deck: Deck, species: Species[], symbiosis: Symbiosis[], seed: string, rules: number, linksOf: number, help?: Help): Board | null {
  const dealSeed = deck.id === 'beaver_pond' && rules >= 22 ? plainSeed(seed) : seed;
  const board = buildBoard(speciesAt(help?.brought ? { ...deck, species: [...new Set([...deck.species, ...help.brought])] } : deck, species, linksOf), linksIn(deck, linksAt(deck, symbiosis, linksOf)), { ...deck, help, start: startOf(deck, dealSeed) }, dealSeed, true, rules);
  return board && { ...board, seed, rules, ...(dealSeed !== seed && seed.includes(WEATHER) && { weatherTrial: true }) };
}

/** A long game in which the player only plants, and animals come by themselves. Being tried out */
export function wildGameIn(deck: Deck, species: Species[], symbiosis: Symbiosis[], seed: string, rules = LONG_RULES, help?: Help): Board | null {
  // Games begun before rules 8 have no chapters here
  const board = endlessGameIn(deck, species, symbiosis, seed, rules < 8 ? Math.min(rules, 2) : rules, rules, help);
  return board && { ...board, rules, animalsCome: true, ...(deck.id === 'beaver_pond' && rules >= 22 && seed.endsWith(VALLEY) && { valleyTrial: true }) };
}

export function puzzleIn(deck: Deck, species: Species[], symbiosis: Symbiosis[], seed: string): Puzzle | null {
  // Each deck keeps its own games and best scores for the same day
  return buildPuzzle(speciesIn(deck, species), linksIn(deck, symbiosis), deck, deck.id === FIRST_DECK ? seed : `${seed}@${deck.id}`);
}

/** All possible providers in this place, before a particular game deals its cards. */
export function webIn(deck: Deck, species: Species[], links: Symbiosis[]) {
  return deckWeb(speciesIn(deck, species), linksIn(deck, links), deck.grazer);
}
