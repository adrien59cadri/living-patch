import pennypack from '../data/places/pennypack.json';
import type { Species, Symbiosis } from '../types';
import { atLevel, buildPuzzle } from './game';
import { isLevel } from './levels';
import type { Puzzle } from './game';
import { regionsOf, viewInRegion } from './occurrences';

/**
 * Where a game can be set. A game is always played in one place, with only the species recorded there,
 * however much data is loaded. Loading a region in Settings is what makes its places available.
 */
export interface Place {
  id: string;
  name: string;
  near: string;
  /** The region whose data this place needs */
  region: string;
  species: string[];
}

/** The first one is where a new player starts. To add a place, add its file here. */
export const PLACES: Place[] = [pennypack];

export const speciesIn = (place: Place, species: Species[]): Species[] => {
  const recorded = new Set(place.species);
  return species.filter(s => recorded.has(s.id) && regionsOf(s).includes(place.region)).map(s => viewInRegion(s, place.region));
};

export const placesFor = (species: Species[], places = PLACES): Place[] => {
  const loaded = new Set(species.flatMap(regionsOf));
  return places.filter(p => loaded.has(p.region));
};

/** Links recorded in the place's region, in an order that does not depend on which packs are loaded. */
function linksIn(place: Place, symbiosis: Symbiosis[]): Symbiosis[] {
  const key = (s: Symbiosis) => [s.source, s.verb, ...[...s.targets].sort()].join('|');
  return symbiosis
    .filter(s => !s.regions || s.regions.includes(place.region))
    .map(s => ({ s, key: key(s) }))
    .sort((a, b) => (a.key < b.key ? -1 : 1))
    .map(({ s }) => s);
}

export function puzzleIn(place: Place, species: Species[], symbiosis: Symbiosis[], seed: string): Puzzle | null {
  // Each place keeps its own games and best scores for the same day
  return buildPuzzle(speciesIn(place, species), linksIn(place, symbiosis), place.region, place.id === PLACES[0].id ? seed : `${seed}@${place.id}`);
}

/** The puzzle of a shared game, from the seed on its board: "day", "day@place" or either with "~level". */
export function puzzleFrom(boardSeed: string, places: Place[], species: Species[], symbiosis: Symbiosis[]): Puzzle | null {
  const [where, level = 'normal'] = boardSeed.split('~');
  const [seed, placeId = PLACES[0].id] = where.split('@');
  const place = places.find(p => p.id === placeId);
  const puzzle = place && isLevel(level) ? puzzleIn(place, species, symbiosis, seed) : null;
  return puzzle && isLevel(level) ? atLevel(puzzle, level) : null;
}
