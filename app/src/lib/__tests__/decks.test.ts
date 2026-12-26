import { describe, expect, it } from 'vitest';
import { puzzleIn, speciesIn } from '../decks';
import { buildIndexes } from '../../data';
import { basePack, coastPack } from '../../test/realData';

const [pennypack] = buildIndexes([basePack]).decks;
const coast = { ...pennypack, id: 'coast', region: 'maryland_to_maine' as const };

describe('decks', () => {
  it('come with their pack', () => {
    expect(buildIndexes([basePack]).decks.map(p => p.id)).toEqual(['pennypack']);
    expect(buildIndexes([coastPack]).decks).toEqual([]);
    expect(buildIndexes([coastPack, basePack]).decks).toEqual([pennypack]);
  });

  it('use a subset of the loaded species', () => {
    const { species } = buildIndexes([basePack, coastPack]);
    expect(speciesIn(pennypack, species).length).toBeLessThan(species.length);
    expect(speciesIn(pennypack, species).map(s => s.id).sort()).toEqual([...pennypack.species].sort());
  });

  it('give the same game whatever other data is loaded', () => {
    const alone = buildIndexes([basePack]);
    const more = buildIndexes([coastPack, basePack]);
    for (const day of ['2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04', '2027-03-05', '2027-03-06']) {
      const [a, b] = [alone, more].map(d => puzzleIn(pennypack, d.species, d.symbiosis, day)!);
      expect(b.board.deck).toEqual(a.board.deck);
      expect(b.board.links).toEqual(a.board.links);
      expect(b.goal).toEqual(a.goal);
    }
  });

  it('have their own games on the same day', () => {
    const d = buildIndexes([basePack, coastPack]);
    expect(puzzleIn(coast, d.species, d.symbiosis, '2027-03-01')!.board.seed).not.toBe(puzzleIn(pennypack, d.species, d.symbiosis, '2027-03-01')!.board.seed);
  });
});
