import type { Species, Symbiosis } from '../types';
import { wordsOf } from '../../../pack-tools/lib/interactions';
import { HERD_BREEDS_AT, HERD_EATS, eatenNext } from './herd';
import { NEW_PLANTS } from './numbers';
import type { Board, GameState, Link, Need } from './board';
import { SETBACKS } from './setbacks';
import { settingById } from './settings';

/** A plant, what eats it, and what hunts that. Real links, by the creek where all belong. */
export const GUIDE_CHAIN = ['plant_common-cattail', 'mammal_muskrat', 'mammal_mink'];
/** Already there: a tree that deer like, and an animal that would leave without it */
export const GUIDE_START = ['plant_black-willow', 'mammal_beaver'];
/** Every animal in the guided game, with its one food */
const EATS: [string, string][] = [[GUIDE_CHAIN[1], GUIDE_CHAIN[0]], [GUIDE_CHAIN[2], GUIDE_CHAIN[1]], [GUIDE_START[1], GUIDE_START[0]]];

/** The short game that teaches the rules by playing. Null when the data it needs is not loaded. */
export function guideBoard(species: Species[], symbiosis: Symbiosis[]): Board | null {
  const ids = [...GUIDE_CHAIN, ...GUIDE_START];
  const speciesById = new Map(species.filter(s => ids.includes(s.id)).map(s => [s.id, s]));
  if (speciesById.size < ids.length) return null;
  const needs = new Map<string, Need[]>();
  const links: Link[] = [];
  for (const [id, food] of EATS) {
    const sym = symbiosis.find(s => s.source === id && s.targets.includes(food));
    if (!sym) return null;
    needs.set(id, [{ kind: 'food', phrase: 'finds food in', providers: [food] }]);
    links.push({ from: id, to: food, words: wordsOf(sym) });
  }
  return {
    grazer: 'mammal_white-tailed-deer',
    seed: 'guide', setting: settingById('creek'), speciesById, needs, links, start: GUIDE_START, deck: GUIDE_CHAIN,
    // Nobody eats anything up while there is so much else to learn
    eats: new Map(), hunters: new Map(), invaders: [], setback: SETBACKS.blight, setbackStrikes: Infinity, wish: null,
    // One more deer comes after the second turn, and then there are enough to do harm
    herd: HERD_EATS[0] - Math.floor((2 * (HERD_EATS[0] - 1)) / HERD_BREEDS_AT), browsed: new Map([[GUIDE_START[0], true]]),
    // Only a few willows fit on this bank, so the deer can finish them in one go
    room: { [GUIDE_START[0]]: NEW_PLANTS },
  };
}

/** What the player learns, in order. */
export const GUIDE_STEPS = ['plant', 'eater', 'end', 'hunter', 'end again', 'deer'] as const;
export type GuideStep = (typeof GUIDE_STEPS)[number];

/** Worked out from the game itself, so it can't get out of step with it. Null once all is done. */
export function guideStep(board: Board, state: GameState): GuideStep | null {
  const [plant, eater, hunter] = GUIDE_CHAIN.map(id => state.patch.includes(id));
  if (!plant) return 'plant';
  if (!eater) return 'eater';
  if (state.turn === 0) return 'end';
  if (!hunter) return 'hunter';
  if (state.turn === 1) return 'end again';
  return eatenNext(board, state).length > 0 ? 'deer' : null;
}
