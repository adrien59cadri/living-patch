import type { Species, Symbiosis } from '../types';
import { INTERACTION_VERBS } from '../../../pack-tools/lib/interactions';
import type { Board, Link, Need } from './game';
import { SETBACKS } from './setbacks';
import { settingById } from './settings';

/** A plant, what eats it, and what hunts that. Real links, by the creek where all three belong. */
export const GUIDE_CHAIN = ['plant_common-cattail', 'mammal_muskrat', 'mammal_mink'];
const START = ['plant_black-willow'];

/** The three-turn game that teaches the rules by playing. Null when the data it needs is not loaded. */
export function guideBoard(species: Species[], symbiosis: Symbiosis[]): Board | null {
  const speciesById = new Map(species.filter(s => [...GUIDE_CHAIN, ...START].includes(s.id)).map(s => [s.id, s]));
  if (speciesById.size < GUIDE_CHAIN.length + START.length) return null;
  const needs = new Map<string, Need[]>();
  const links: Link[] = [];
  for (const [i, id] of GUIDE_CHAIN.entries()) {
    if (i === 0) continue;
    const food = GUIDE_CHAIN[i - 1];
    const sym = symbiosis.find(s => s.source === id && s.targets.includes(food));
    if (!sym) return null;
    needs.set(id, [{ kind: 'food', phrase: 'finds food in', providers: [food] }]);
    links.push({ from: id, to: food, phrase: INTERACTION_VERBS[sym.verb].label });
  }
  return {
    seed: 'guide', setting: settingById('creek'), speciesById, needs, links, start: START, deck: GUIDE_CHAIN,
    invaders: [], setback: SETBACKS.blight, setbackStrikes: Infinity, herd: 0, browsed: new Map(),
  };
}
