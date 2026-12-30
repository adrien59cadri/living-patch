import { describe, expect, it } from 'vitest';
import { puzzleIn, speciesIn } from '../decks';
import { belongsIn } from '../settings';
import { buildIndexes } from '../../data';
import { basePack, coastPack } from '../../test/realData';

const [pennypack, tinicum, beaverPond, meadow, wood, upper, mouth, field] = buildIndexes([basePack]).decks;
const coast = { ...pennypack, id: 'coast', region: 'maryland_to_maine' as const };

describe('decks', () => {
  it('come with their pack', () => {
    expect(buildIndexes([basePack]).decks.map(p => p.id)).toEqual(['pennypack', 'tinicum', 'beaver_pond', 'meadow', 'backyard_wood', 'upper_pennypack', 'pennypack_mouth', 'worn_field']);
    const [reef] = buildIndexes([coastPack]).decks;
    expect(reef).toMatchObject({ id: 'oyster_reef', state: 'development', region: 'northeast_pa' });
    expect(buildIndexes([coastPack, basePack]).decks).toEqual([reef, pennypack, tinicum, beaverPond, meadow, wood, upper, mouth, field]);
    expect(upper.species).toEqual(pennypack.species);
    expect(mouth).toMatchObject({ state: 'development', on_map: { start: 'bank' } });
    expect(field).toMatchObject({ state: 'development', on_map: { start: 'fallow' } });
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

  // Saved games are lists of moves. If this fails, a data change spoils those already begun: see `old_links` in a deck
  it('have their own games on the same day', () => {
    const d = buildIndexes([basePack, coastPack]);
    expect(puzzleIn(coast, d.species, d.symbiosis, '2027-03-01')!.board.seed).not.toBe(puzzleIn(pennypack, d.species, d.symbiosis, '2027-03-01')!.board.seed);
  });

  it('of the marsh deal a marsh, with plenty to do', () => {
    const { species, symbiosis } = buildIndexes([basePack]);
    const seen = new Set<string>();
    const share: number[] = [];
    for (const day of ['2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04', '2027-03-05', '2027-03-06']) {
      const { board, goal } = puzzleIn(tinicum, species, symbiosis, day)!;
      expect(board.setting.id).toBe('marsh');
      expect(goal.best).toBeGreaterThan(70);
      board.deck.forEach(id => seen.add(id));
      share.push(board.deck.filter(id => belongsIn(board.speciesById.get(id)!.habitat, board.setting)).length / board.deck.length);
    }
    expect(Math.min(...share)).toBeGreaterThan(0.5);
    expect(seen.size).toBeGreaterThan(60);
  }, 30000);
});
