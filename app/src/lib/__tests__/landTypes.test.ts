import { describe, expect, it } from 'vitest';
import { LAND_CHANGES, LAND_TYPES, reachableTypes } from '../../../../pack-tools/lib/vocabulary';
import type { LandType } from '../../../../pack-tools/lib/vocabulary';
import { buildIndexes } from '../../data';
import { basePack, coastPack, francePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../decks';
import { play, startGame } from '../game';
import { isOver } from '../ground';
import { seededRandom } from '../random';
import type { GameState } from '../board';
import { GROWTH, ladderOf } from '../land';
import { WATER } from '../water';
import { choose } from '../../../sim/audit/bot';

const { decks, species, symbiosis } = buildIndexes([basePack, francePack, coastPack]);
/** What a field and a wood call each step is in land.ts. The water has its own steps */
const WET = ['meadow', 'wet_meadow', 'marsh', 'pond'] as const satisfies readonly LandType[];
const typeOf = (s: GameState): LandType | null => {
  const ladder = ladderOf(s);
  return ladder ? ladder.steps[ladder.now].type : s.water !== undefined ? WET[s.water] : null;
};

describe('the shared list of land types', () => {
  it('has one type for each step of today', () => {
    expect(WET).toHaveLength(WATER.length);
    // The same answers would mean the same land
    const answers = Object.values(LAND_TYPES).map(({ label, ...rest }) => { void label; return JSON.stringify(rest); });
    expect(new Set(answers).size).toBe(answers.length);
    // An open meadow is a meadow. The other names of the field and the pond are the same words
    for (const [i, { name, type }] of GROWTH.entries()) if (i > 0) expect(LAND_TYPES[type].label).toBe(name);
    for (const [i, { name }] of WATER.entries()) expect(LAND_TYPES[WET[i]].label).toBe(name);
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
        if (isOver(state)) {
          state = play(board, state, { type: 'goOn' });
          continue;
        }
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
