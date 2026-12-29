import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, francePack } from '../../test/realData';
import { longGameIn, puzzleIn, wildGameIn } from '../decks';
import { play, startGame } from '../game';
import { HEDGE_KINDS } from '../numbers';
import { hasHedges, hedgeOf, isHeldByPlants, plantsAtRisk } from '../trouble';
import type { GameState } from '../board';

const { species, symbiosis, decks } = buildIndexes([basePack, francePack]);
const elorn = decks.find(d => d.id === 'elorn')!;
const board = longGameIn(elorn, species, symbiosis, 'a')!;
const dealt = [...board.start, ...board.deck, ...board.chapters!.flatMap(c => c.brings)];
const hedge = hedgeOf(board, dealt);
const trout = 'fish_brown-trout';
/** What the trout lives on, so nothing but the mud can drive it out */
const water = [trout, 'tree_common-alder', 'plant_green-algae', 'fish_common-minnow', 'insect_green-drake-mayfly', 'invertebrate_freshwater-shrimp', 'insect_midge'];

/** The turn before muddy runoff, with this in the patch */
const before = (patch: string[]): GameState => {
  const state = startGame({ ...board, invaders: [] });
  return { ...state, patch, count: Object.fromEntries(patch.map(id => [id, 6])), herd: 0, turn: state.long!.strikes - 1 };
};

describe('hedges in the Élorn valley', () => {
  it('begin long games with muddy runoff, which daily patches never have', () => {
    expect(board.setback.id).toBe('runoff');
    for (const day of ['2027-03-02', '2027-03-05', '2027-03-08']) expect(puzzleIn(elorn, species, symbiosis, day)!.board.setback.id).not.toBe('runoff');
    for (const deck of decks.filter(d => d.region !== 'france')) expect(longGameIn(deck, species, symbiosis, 'a')!.setbacks!.map(s => s.id)).not.toContain('runoff');
  });

  it('keep mud out of the stream once enough kinds grow', () => {
    const few = [...hedge.slice(0, HEDGE_KINDS - 1), ...water];
    const enough = [...hedge.slice(0, HEDGE_KINDS), ...water];
    expect(hasHedges(board, few)).toBe(false);
    expect(plantsAtRisk(board, few)).toEqual([trout]);
    expect(plantsAtRisk(board, enough)).toEqual([]);
    const calm = { ...board, invaders: [] };
    expect(play(calm, before(few), { type: 'end' }).lost.map(l => l.reason)).toContain('left when mud buried the gravel it needs');
    expect(play(calm, before(enough), { type: 'end' }).news).toContain('Your hedges held back the soil, so the stream stayed clear.');
  });

  it('hold off a drought there, but not in Pennsylvania', () => {
    expect(isHeldByPlants(board, hedge, 'drought')).toBe(true);
    const pennypack = longGameIn(decks[0], species, symbiosis, 'a')!;
    expect(isHeldByPlants({ ...pennypack, speciesById: board.speciesById }, hedge, 'drought')).toBe(false);
  });

  it('are dealt with some to spare, and so are pearl mussels and the fish that carry them', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) for (const deal of [longGameIn, wildGameIn]) {
      const b = deal(elorn, species, symbiosis, seed)!;
      const ids = [...b.start, ...b.deck, ...b.chapters!.flatMap(c => c.brings), ...(b.animalsCome ? b.needs.keys() : [])];
      expect(hedgeOf(b, ids).length).toBeGreaterThan(HEDGE_KINDS);
      for (const id of ['invertebrate_freshwater-pearl-mussel', trout]) expect(ids).toContain(id);
    }
  });

  it('are never worn down through the droppings a beetle eats', () => {
    expect(symbiosis.some(s => s.takes?.includes('droppings'))).toBe(true);
    for (const [eater, eaten] of board.eats) if (eater === 'insect_dor-beetle') expect(eaten).toEqual([]);
  });
});
