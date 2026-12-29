import { describe, expect, it } from 'vitest';
import { LAND_CHANGES, LAND_TYPES, reachableTypes } from '../../../../pack-tools/lib/vocabulary';
import type { LandType } from '../../../../pack-tools/lib/vocabulary';
import { buildIndexes } from '../../data';
import { basePack, coastPack, francePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../decks';
import { play, startGame } from '../game';
import { seededRandom } from '../random';
import type { GameState } from '../board';
import { GROWTH } from '../growth';
import { LIGHT } from '../light';
import { WATER } from '../water';
import { choose } from '../../../sim/audit/bot';

const { decks, species, symbiosis } = buildIndexes([basePack, francePack, coastPack]);
/** The steps of the three ladders of today, each as one type */
const TYPES = {
  woody: ['meadow', 'meadow_with_shrubs', 'thicket', 'young_woods'],
  light: ['shady_woods', 'dappled_woods', 'woods_with_gaps'],
  water: ['meadow', 'wet_meadow', 'marsh', 'pond'],
} as const satisfies Record<string, readonly LandType[]>;
const typeOf = (s: GameState): LandType | null =>
  s.woody !== undefined ? TYPES.woody[s.woody] : s.light !== undefined ? TYPES.light[s.light] : s.water !== undefined ? TYPES.water[s.water] : null;

describe('the shared list of land types', () => {
  it('has one type for each step of today', () => {
    expect(TYPES.woody).toHaveLength(GROWTH.length);
    expect(TYPES.light).toHaveLength(LIGHT.length);
    expect(TYPES.water).toHaveLength(WATER.length);
    // The same answers would mean the same land
    const answers = Object.values(LAND_TYPES).map(({ label, ...rest }) => { void label; return JSON.stringify(rest); });
    expect(new Set(answers).size).toBe(answers.length);
    // An open meadow is a meadow. The other names of the field and the pond are the same words
    for (const [i, { name }] of GROWTH.entries()) if (i > 0) expect(LAND_TYPES[TYPES.woody[i]].label).toBe(name);
    for (const [i, { name }] of WATER.entries()) expect(LAND_TYPES[TYPES.water[i]].label).toBe(name);
  });
  it('has a source for every change, and no type or change that no place uses', () => {
    for (const { source } of Object.values(LAND_CHANGES)) expect(source).toMatch(/^https:\/\//);
    const lands = decks.flatMap(d => d.lands).filter(l => l.begins_as);
    expect(new Set(lands.flatMap(l => l.changes ?? []))).toEqual(new Set(Object.keys(LAND_CHANGES)));
    expect(new Set(lands.flatMap(l => [...reachableTypes(l.begins_as!, l.changes ?? [])]))).toEqual(new Set(Object.keys(LAND_TYPES)));
  });
  for (const id of ['meadow', 'beaver_pond', 'backyard_wood']) it(`lists every change that games in ${id} make`, () => {
    const deck = decks.find(d => d.id === id)!;
    const [{ begins_as, changes }] = deck.lands;
    const steps = new Set(changes!.flatMap(c => LAND_CHANGES[c].steps.map(s => s.join(' → '))));
    const seen = new Set<string>();
    for (const deal of [longGameIn, wildGameIn]) for (const policy of ['care', 'cards'] as const) for (const n of [1, 2, 3]) {
      const board = deal(deck, species, symbiosis, `long-land${n}`)!;
      const random = seededRandom(board.seed);
      let state = startGame(board);
      expect(typeOf(state)).toBe(begins_as);
      while (state.turn < 40) {
        const next = play(board, state, choose(board, state, policy, random));
        if (next === state) break;
        if (typeOf(next) !== typeOf(state)) seen.add(`${typeOf(state)} → ${typeOf(next)}`);
        state = next;
      }
    }
    expect(seen.size).toBeGreaterThan(1);
    expect([...seen].filter(s => !steps.has(s))).toEqual([]);
  });
});
