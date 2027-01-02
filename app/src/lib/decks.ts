import { VALLEY } from './stepBack';
import { plainSeed } from './pondWeather';
import type { Deck, Species, Start, Symbiosis } from '../types';
import { LONG_RULES, playable } from './rules';
import { buildBoard, deckWeb } from './deal';
import { buildPuzzle } from './puzzle';
import type { Board, Help, Puzzle } from './board';
import { regionsOf, viewInRegion } from './occurrences';

/*
 * A game is always played with one deck: the species of one place, however much data is loaded.
 * Decks come from the packs, so turning on a pack in Settings is what makes its places available.
 */

/** Its games keep the plain date as their seed, as they had before there could be other decks */
const FIRST_DECK = 'pennypack';

export const speciesIn = (deck: Deck, species: Species[]): Species[] => {
  const recorded = new Set(deck.species);
  return species.filter(s => recorded.has(s.id) && regionsOf(s).includes(deck.guide ?? deck.region)).map(s => viewInRegion(s, deck.guide ?? deck.region));
};

/** Links recorded in the deck's region, in an order that does not depend on which packs are loaded. */
export function linksIn(deck: Deck, symbiosis: Symbiosis[]): Symbiosis[] {
  const key = (s: Symbiosis) => [s.source, s.verb, ...[...s.targets].sort()].join('|');
  return symbiosis
    .filter(s => !s.regions || s.regions.includes(deck.guide ?? deck.region))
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
export function longGameIn(deck: Deck, species: Species[], symbiosis: Symbiosis[], seed: string, rules = LONG_RULES, help?: Help, skirmishTools?: Board['skirmishTools']): Board | null {
  const board = endlessGameIn(deck, species, symbiosis, seed, rules, help);
  return board && { ...board, opens: undefined, roads: undefined, standsAlone: true, ...(skirmishTools && { skirmishTools }) };
}

function endlessGameIn(deck: Deck, species: Species[], symbiosis: Symbiosis[], seed: string, rules: number, help?: Help): Board | null {
  if (!playable(rules) || seed.includes('!pond1')) return null;
  const dealSeed = deck.id === 'beaver_pond' ? plainSeed(seed) : seed;
  const opens = deck.opens?.filter(o => !o.fromRules || rules >= o.fromRules).map(({ retiredFrom, ...o }) =>
    retiredFrom && rules >= retiredFrom ? { ...o, retiredFrom, isRetired: true } : o);
  const board = buildBoard(speciesIn(help?.brought ? { ...deck, species: [...new Set([...deck.species, ...help.brought])] } : deck, species), linksIn(deck, symbiosis), { ...deck, opens: opens?.length ? opens : undefined, region: deck.guide ?? deck.region, help, start: startOf(deck, dealSeed) }, dealSeed, true, rules);
  return board && { ...board, seed, rules };
}

/** A long game in which the player only plants, and animals come by themselves. Being tried out */
export function wildGameIn(deck: Deck, species: Species[], symbiosis: Symbiosis[], seed: string, rules = LONG_RULES, help?: Help): Board | null {
  const board = endlessGameIn(deck, species, symbiosis, seed, rules, help);
  return board && { ...board, rules, animalsCome: true, ...(deck.id === 'beaver_pond' && seed.endsWith(VALLEY) && { valleyTrial: true }) };
}

/** What the search for a daily patch needs. Each deck keeps its own games and best scores for the same day */
export const puzzleParts = (deck: Deck, species: Species[], symbiosis: Symbiosis[], seed: string): Parameters<typeof buildPuzzle> =>
  [speciesIn(deck, species), linksIn(deck, symbiosis), deck, deck.id === FIRST_DECK ? seed : `${seed}@${deck.id}`];

export function puzzleIn(deck: Deck, species: Species[], symbiosis: Symbiosis[], seed: string): Puzzle | null {
  return deck.settlement ? null : buildPuzzle(...puzzleParts(deck, species, symbiosis, seed));
}

/** All possible providers in this place, before a particular game deals its cards. */
export function webIn(deck: Deck, species: Species[], links: Symbiosis[]) {
  return deckWeb(speciesIn(deck, species), linksIn(deck, links), deck.grazer, deck.settlement);
}
