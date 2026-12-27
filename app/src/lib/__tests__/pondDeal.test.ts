import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../decks';
import { POND_PLANTS } from '../game';
import { atHomeAt, POND } from '../water';

const { species, symbiosis, decks, speciesById } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'beaver_pond')!;
const pondPlants = (seed: string, rules?: number) => {
  const board = longGameIn(deck, species, symbiosis, seed, rules)!;
  return [...board.start, ...board.deck, ...board.chapters!.flatMap(c => c.brings)].filter(id => !board.needs.has(id) && atHomeAt(speciesById.get(id)!, POND)).length;
};

describe('a long game behind a dam', () => {
  it('holds places for pond plants, from rules 10', () => {
    for (const seed of ['a', 'b', 'c', 'd']) {
      expect(pondPlants(seed)).toBeGreaterThanOrEqual(POND_PLANTS);
      expect(pondPlants(seed, 9)).toBeLessThan(POND_PLANTS);
    }
  });

  // A player had only plants of dry ground left from the second chapter on
  it('keeps plants that do well on a pond for the second and third chapter', () => {
    for (const make of [longGameIn, wildGameIn]) for (const seed of ['a', 'b', 'c', 'd', 'e']) {
      const board = make(deck, species, symbiosis, seed)!;
      for (const { brings } of board.chapters!.slice(1, 3)) {
        const plants = brings.filter(id => !board.needs.has(id));
        expect(plants.length).toBeGreaterThanOrEqual(6);
        expect(plants.filter(id => atHomeAt(speciesById.get(id)!, POND, true)).length / plants.length).toBeGreaterThan(0.6);
      }
    }
  });
});
