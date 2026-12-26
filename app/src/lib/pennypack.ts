import place from '../data/pennypack.json';
import type { Species } from '../types';

/** Where the game is set. Its species are a subset of the Northeast PA pack. */
export const GAME_PLACE = place.name;
export const GAME_REGION = 'northeast_pa';

const recorded = new Set(place.species);

export const speciesInPlace = (species: Species[]): Species[] => species.filter(s => recorded.has(s.id));
