import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn } from '../decks';
import { POND_PLANTS } from '../game';
import { atHomeAt, POND } from '../water';

const { species, symbiosis, decks, speciesById } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'beaver_pond')!;
const pondPlants = (seed: string, rules?: number) => {
  const board = longGameIn(deck, species, symbiosis, seed, rules)!;
  return [...board.start, ...board.deck].filter(id => !board.needs.has(id) && atHomeAt(speciesById.get(id)!, POND)).length;
};

describe('a long game behind a dam', () => {
  it('holds places for pond plants, from rules 10', () => {
    for (const seed of ['a', 'b', 'c', 'd']) {
      expect(pondPlants(seed)).toBeGreaterThanOrEqual(POND_PLANTS);
      expect(pondPlants(seed, 9)).toBeLessThan(POND_PLANTS);
    }
  });
});
