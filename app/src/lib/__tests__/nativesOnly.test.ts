import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, francePack } from '../../test/realData';
import { buildBoard } from '../deal';
import { linksIn, longGameIn, speciesIn, wildGameIn } from '../decks';
import { startGame } from '../game';
import { nearbyOf } from '../needs';
import type { Board } from '../board';
import { rankPlants } from '../planting';

const { species, symbiosis, decks } = buildIndexes([basePack, francePack]);

/** Every species the game suggests: as a card, at the start, as what an animal needs, from next door, or nearby */
const suggestedBy = (board: Board): string[] => [
  ...board.start, ...board.deck, ...(board.chapters ?? []).flatMap(c => c.brings),
  ...[...board.needs.values()].flat().flatMap(need => need.providers),
  ...(board.comers ?? []), ...(board.pondLife ?? []), ...(board.wetLife ?? []), ...(board.takesBox ?? []),
  ...(board.animalsCome ? nearbyOf(board, startGame(board)) : []),
];

describe('species people brought here, and invasive ones', () => {
  it.each(decks.map(d => [d.name, d] as const))('are never suggested in %s', (_, deck) => {
    // A daily patch is one of these deals. Its star scores take long to find and add no species
    const daily = (seed: string) => buildBoard(speciesIn(deck, species), linksIn(deck, symbiosis), deck, seed)!;
    for (const seed of ['a', 'b', 'c']) {
      const boards = [daily(seed), longGameIn(deck, species, symbiosis, seed)!, wildGameIn(deck, species, symbiosis, seed)!];
      for (const board of boards) expect(suggestedBy(board).filter(id => board.speciesById.get(id)?.status)).toEqual([]);
    }
  }, 60000);

  it('are never recommended for planting', () => {
    const recommended = rankPlants(species, symbiosis, { region: 'northeast_pa' }).map(r => r.plant);
    expect(recommended.length).toBeGreaterThan(50);
    expect(recommended.filter(p => p.occurrences?.some(o => o.region === 'northeast_pa' && o.status)).map(p => p.id)).toEqual([]);
  });
});
