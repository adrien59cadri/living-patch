import { describe, expect, it } from 'vitest';
import { PLACES, placesFor, puzzleIn, speciesIn } from '../places';
import { buildIndexes } from '../../data';
import type { LoadedPack } from '../../data';
import taxaFile from '../../../../pack-tools/taxa.json';
import baseFile from '../../../../pack-tools/packs/0-base.json';
import coastFile from '../../../../pack-tools/packs/3-maryland-to-maine.json';

const load = (...files: object[]) => buildIndexes(files.map(f => ({ ...f, taxa: taxaFile.taxa }) as unknown as LoadedPack));
const [pennypack] = PLACES;
const coast = { ...pennypack, id: 'coast', region: 'maryland_to_maine' };

describe('places', () => {
  it('can be chosen only when the data of their region is loaded', () => {
    const both = [pennypack, coast];
    expect(placesFor(load(baseFile).species, both)).toEqual([pennypack]);
    expect(placesFor(load(baseFile, coastFile).species, both)).toEqual(both);
    expect(placesFor([], both)).toEqual([]);
  });

  it('use a subset of the loaded species', () => {
    const { species } = load(baseFile, coastFile);
    expect(speciesIn(pennypack, species).length).toBeLessThan(species.length);
    expect(speciesIn(pennypack, species).map(s => s.id).sort()).toEqual([...pennypack.species].sort());
  });

  it('give the same game whatever other data is loaded', () => {
    const alone = load(baseFile);
    const more = load(coastFile, baseFile);
    for (const day of ['2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04', '2027-03-05', '2027-03-06']) {
      const [a, b] = [alone, more].map(d => puzzleIn(pennypack, d.species, d.symbiosis, day)!);
      expect(b.board.deck).toEqual(a.board.deck);
      expect(b.board.links).toEqual(a.board.links);
      expect(b.goal).toEqual(a.goal);
    }
  });

  it('have their own games on the same day', () => {
    const d = load(baseFile, coastFile);
    expect(puzzleIn(coast, d.species, d.symbiosis, '2027-03-01')!.board.seed).not.toBe(puzzleIn(pennypack, d.species, d.symbiosis, '2027-03-01')!.board.seed);
  });
});
