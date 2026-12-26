import type { Place, Species, Symbiosis } from '../types';
import { buildPuzzle } from './game';
import type { Puzzle } from './game';
import { regionsOf, viewInRegion } from './occurrences';

/*
 * A game is always played in one place, with only the species recorded there, however much data is loaded.
 * Places come from the packs, so turning on a region in Settings is what makes its places available.
 */

/** Its games keep the plain date as their seed, as they had before there could be other places */
const FIRST_PLACE = 'pennypack';

export const speciesIn = (place: Place, species: Species[]): Species[] => {
  const recorded = new Set(place.species);
  return species.filter(s => recorded.has(s.id) && regionsOf(s).includes(place.region)).map(s => viewInRegion(s, place.region));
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
  return buildPuzzle(speciesIn(place, species), linksIn(place, symbiosis), place.region, place.id === FIRST_PLACE ? seed : `${seed}@${place.id}`);
}
