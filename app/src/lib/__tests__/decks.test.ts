import { describe, expect, it } from 'vitest';
import { longGameIn, puzzleIn, speciesIn } from '../decks';
import { LONG_RULES } from '../game';
import { belongsIn } from '../settings';
import { buildIndexes } from '../../data';
import { basePack, coastPack } from '../../test/realData';

const [pennypack, tinicum, beaverPond, meadow, wood] = buildIndexes([basePack]).decks;
const coast = { ...pennypack, id: 'coast', region: 'maryland_to_maine' as const };

const FIRST_CARDS = [
  'plant_poison-ivy',
  'plant_white-ash',
  'plant_swamp-milkweed',
  'plant_shagbark-hickory',
  'bird_red-bellied-woodpecker',
  'plant_american-beech',
  'bird_black-capped-chickadee',
  'plant_jack-in-the-pulpit',
];

describe('decks', () => {
  it('come with their pack', () => {
    expect(buildIndexes([basePack]).decks.map(p => p.id)).toEqual(['pennypack', 'tinicum', 'beaver_pond', 'meadow', 'backyard_wood']);
    expect(buildIndexes([coastPack]).decks).toEqual([]);
    expect(buildIndexes([coastPack, basePack]).decks).toEqual([pennypack, tinicum, beaverPond, meadow, wood]);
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
  it('deal an old long game the way it was dealt when it began', () => {
    const { species, symbiosis } = buildIndexes([basePack]);
    const dealt = (rules: number) => longGameIn(pennypack, species, symbiosis, 'a', rules)!.deck.slice(0, 8);
    expect(dealt(5)).toEqual(FIRST_CARDS);
    expect(dealt(LONG_RULES)).not.toEqual(FIRST_CARDS);
  });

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
