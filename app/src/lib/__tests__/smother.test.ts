import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { goalsNow } from '../chapters';
import { wildGameIn } from '../decks';
import { play, startGame } from '../game';
import { isPlant } from '../ground';
import { SMOTHERS_FROM, THRIVING_AT } from '../numbers';
import { SMOTHER_RULES } from '../rules';
import { coverNeeded, coverNow, smothers } from '../smother';
import type { Board, GameState } from '../board';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const boardOf = (place: string, rules?: number) => wildGameIn(decks.find(d => d.id === place)!, species, symbiosis, 'long-a', rules)!;
const end = { type: 'end' } as const;

/** Just enough plants, as many of each as thrive, with this weed among them */
function covered(board: Board, chapter = SMOTHERS_FROM): GameState {
  const start = startGame(board);
  const needed = coverNeeded({ ...board, rules: SMOTHER_RULES }, { long: { ...start.long!, chapter: SMOTHERS_FROM } })!;
  const plants = [...new Set([...board.start, ...board.deck, ...board.chapters!.flatMap(c => c.brings)])].filter(id => isPlant(board.speciesById.get(id)!));
  const shades = (id: string) => ['tree', 'shrub', 'vine'].includes(board.speciesById.get(id)!.form);
  // One to spare, as the weed may take one
  const patch = [...plants.filter(shades).slice(0, needed.shade && needed.shade + 1), ...plants.filter(id => !shades(id)).slice(0, needed.ground + 1)];
  const weed = board.invaders.find(i => !i.pest)!.species.id;
  return { ...start, patch, count: Object.fromEntries(patch.map(id => [id, THRIVING_AT + 2])), herd: 0, cover: { [weed]: 2 }, regrowing: {}, long: { ...start.long!, chapter, strikes: 999 } };
}
const weedOf = (state: GameState) => Object.keys(state.cover)[0];

describe('native plants that smother weeds', () => {
  it.each(['upper_pennypack', 'meadow', 'tinicum'])('shrink a weed step by step until it is gone: %s', place => {
    const board = boardOf(place);
    const state = covered(board);
    const weed = weedOf(state);
    expect(smothers(board, state)).toBe(true);
    const once = play(board, state, end);
    expect(once.cover[weed]).toBe(1);
    const twice = play(board, once, end);
    expect(twice.cover[weed]).toBeUndefined();
    expect(twice.regrowing[weed]).toBeUndefined();
    expect(twice.news.join(' ')).toContain('smothered the last of');
  });

  it('needs every layer, and plants that thrive', () => {
    const board = boardOf('upper_pennypack');
    const state = covered(board);
    const trees = state.patch.filter(id => ['tree', 'shrub', 'vine'].includes(board.speciesById.get(id)!.form));
    expect(smothers(board, { ...state, patch: trees })).toBe(false);
    expect(smothers(board, { ...state, patch: state.patch.filter(id => !trees.includes(id)) })).toBe(false);
    const few = { ...state, count: Object.fromEntries(state.patch.map(id => [id, THRIVING_AT - 1])) };
    expect(coverNow(board, few)).toEqual({ shade: 0, ground: 0 });
  });

  it('waits for its chapter, and leaves older games alone', () => {
    const board = boardOf('meadow');
    expect(smothers(board, covered(board, SMOTHERS_FROM - 1))).toBe(false);
    const older = boardOf('meadow', SMOTHER_RULES - 1);
    const state = covered(older);
    expect(smothers(older, state)).toBe(false);
    expect(play(older, state, end).cover[weedOf(state)]).toBeGreaterThanOrEqual(2);
  });

  it('says so when the chapter that brings it begins', () => {
    const board = boardOf('meadow');
    const state = covered(board, SMOTHERS_FROM - 1);
    const next = play(board, { ...state, long: { ...state.long!, isDone: true } }, { type: 'goOn' });
    expect(next.long!.chapter).toBe(SMOTHERS_FROM);
    expect(next.news.join(' ')).toContain('smother weeds');
  });

  it('counts as looking after the weeds in the last chapter', () => {
    for (const [rules, met] of [[SMOTHER_RULES, true], [SMOTHER_RULES - 1, false]] as const) {
      const board = boardOf('meadow', rules);
      const state = { ...covered(board, 4), isHunted: true };
      expect(state.long!.hasCrew).toBeFalsy();
      expect(goalsNow(board, state).find(g => g.text.includes('looked after'))!.met).toBe(met);
    }
  });
});
