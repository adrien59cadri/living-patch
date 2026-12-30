import type { Deck, Planned } from '../types';

type Spot = [number, number];
export interface RiverMap {
  id: string;
  name: string;
  river: string;
  region: Deck['region'];
  places: string[];
  starts: string[];
  next: { name: string; id?: string };
  ideas: string[];
  spots: Record<string, Spot>;
}

/** Presentation only: places, saves, paths and lessons keep their existing regional identities. */
export const RIVER_MAPS: RiverMap[] = [
  {
    id: 'pennypack-creek',
    name: 'Pennypack Creek',
    river: 'Pennypack Creek',
    region: 'northeast_pa',
    places: ['beaver_pond', 'meadow', 'backyard_wood', 'upper_pennypack', 'pennypack', 'worn_field', 'pennypack_mouth'],
    starts: ['beaver_pond', 'backyard_wood'],
    next: { name: 'Delaware at Philadelphia', id: 'delaware-philadelphia' },
    ideas: ['Worn-out farm field', 'Pennypack mouth'],
    spots: {
      beaver_pond: [0, 0], meadow: [1, 0], backyard_wood: [2, 0], upper_pennypack: [1, 1],
      pennypack: [1, 2], worn_field: [2, 2], pennypack_mouth: [1, 3],
      'Worn-out farm field': [2, 2], 'Pennypack mouth': [1, 3],
    },
  },
  {
    id: 'delaware-philadelphia',
    name: 'Delaware at Philadelphia',
    river: 'Delaware River',
    region: 'northeast_pa',
    places: ['tinicum'],
    starts: ['tinicum'],
    next: { name: 'Élorn and bay of Brest' },
    ideas: ['Mussel river', 'Cramer Hill waterfront', 'Washington Avenue Pier'],
    spots: { tinicum: [0, 2], 'Mussel river': [0, 0], 'Cramer Hill waterfront': [2, 0], 'Washington Avenue Pier': [1, 2] },
  },
];

export const riverMap = (id: string | null) => RIVER_MAPS.find(map => map.id === id);
export const placesOn = (map: RiverMap, decks: Deck[]) => decks.filter(deck => deck.region === map.region && map.places.includes(deck.id));
export const ideasOn = (map: RiverMap, planned: Planned[]) => planned.filter(idea => idea.region === map.region && map.ideas.includes(idea.name));
