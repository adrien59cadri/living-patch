import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn } from '../decks';
import { getCommonName } from '../labels';
import { startGame, play, priceOf, countOf, plantsAtRisk, setbackOf, LASTING_COST, MIX_KINDS, PROTECT_COST, type Board, type GameState } from '../game';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const board = longGameIn(decks.find(d => d.id === 'pennypack')!, species, symbiosis, 'a')!;
const older = longGameIn(decks.find(d => d.id === 'pennypack')!, species, symbiosis, 'a', 8)!;
const end = { type: 'end' } as const;
const PLANTS = board.deck.concat(board.start, board.chapters!.flatMap(c => c.brings)).filter(id => board.speciesById.get(id)!.form !== undefined && !board.needs.has(id));

const rich = (b: Board, patch = b.start): GameState => {
  const start = startGame(b);
  return { ...start, effort: 100, herd: 4, patch, count: { ...start.count, ...Object.fromEntries(patch.map(id => [id, 8])) } };
};
/** Just before the first turn with this setback */
const before = (b: Board, state: GameState, id: string): GameState => {
  const i = b.setbacks!.findIndex(s => s.id === id);
  const strikes = b.setbackStrikes + i * 12;
  return { ...state, turn: strikes - 1, long: { ...state.long!, strikes } };
};

describe('since rules 9', () => {
  it('keeps what was built against a setback', () => {
    const id = board.setbacks!.find(s => s.protect)!.id;
    const ready = before(board, rich(board), id);
    expect(priceOf(board, ready, { type: 'protect' })).toBe(LASTING_COST);
    const built = play(board, ready, { type: 'protect' });
    // Round the other setbacks and back to this one
    let state = built;
    while (state.turn < built.long!.strikes + 12 * (board.setbacks!.length - 1)) state = play(board, { ...state, herd: 0, cover: {} }, end);
    expect(setbackOf(board, state).setback.id).toBe(id);
    expect([state.isProtected, priceOf(board, state, { type: 'protect' })]).toEqual([true, null]);
    expect(priceOf(older, before(older, rich(older), id), { type: 'protect' })).toBe(PROTECT_COST);
  });

  it('has no brush wall', () => {
    expect(priceOf(board, rich(board), { type: 'wall' })).toBeNull();
    expect(priceOf(older, rich(older), { type: 'wall' })).not.toBeNull();
  });

  it('breeds deer half as fast where something eats fawns', () => {
    const coyote = 'mammal_eastern-coyote';
    const herd = (b: Board, patch: string[]) => {
      // With its food here, or it would leave
      const all = new Set(patch);
      for (const id of all) for (const need of b.needs.get(id) ?? []) all.add(need.providers[0]);
      let state = rich(b, [...all]);
      for (let i = 0; i < 2; i++) state = play(b, { ...state, effort: 0, cover: {} }, end);
      return state.herd;
    };
    expect(herd(board, [...board.start, coyote])).toBeLessThan(herd(board, board.start));
    expect(herd(older, [...older.start, coyote])).toBe(herd(older, older.start));
  });

  it('takes only half of one plant from a mix hit by blight', () => {
    const many = PLANTS.slice(0, MIX_KINDS);
    const animal = [...board.needs.keys()].find(a => board.needs.get(a)!.some(n => n.providers.includes(many[0])))!;
    const state = before(board, rich(board, [...many, animal]), 'blight');
    const { setback } = setbackOf(board, state);
    expect(plantsAtRisk(board, state.patch, setback)).toEqual([]);
    const after = play(board, { ...state, herd: 0 }, end);
    expect(after.news.join(' ')).toContain('slowed the blight');
    // The same turn without the blight, as the plant grows again at once
    const calm = play(board, { ...state, turn: state.turn - 1, herd: 0 }, end);
    const sick = many.find(id => after.news[0].includes(getCommonName(board.speciesById.get(id)!.common_name)))!;
    expect(countOf(board, after, sick)).toBeLessThan(countOf(board, calm, sick));
    expect(many.every(id => after.patch.includes(id))).toBe(true);
    // One kind fewer, and it takes the whole plant
    expect(plantsAtRisk(board, [...many.slice(0, -1), animal], setback)).toHaveLength(1);
  });

  it('lets the plants already here fill the gap once none is left to add', () => {
    const invader = board.invaders.find(i => !i.pest)!.species.id;
    const pulled = (b: Board, deck: string[]) => ({ ...rich(b), deck, row: [], cover: {}, regrowing: { [invader]: { back: 3, planted: 0 } } });
    expect(play(board, pulled(board, []), end).regrowing).toEqual({});
    expect(play(older, pulled(older, []), end).regrowing).toHaveProperty(invader);
  });
});
