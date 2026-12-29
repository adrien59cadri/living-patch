import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { debugLogOf, shortCodeIn, shortLogOf } from '../debugLog';
import { longGameIn, puzzleIn } from '../decks';
import { play, startGame } from '../game';
import { countOf } from '../ground';
import { crownsCloseNext, leftInShade, treeToCut } from '../landSteps';
import { GAP_PLAN_COST } from '../numbers';
import { canDo, priceOf } from '../prices';
import { linksOf } from '../score';
import type { Board, GameState, Move } from '../board';
import { goalsNow } from '../chapters';
import { CROWNS_CLOSE_AFTER, DAPPLED, DEEP_SHADE, GAPS, GIRDLED_FALLS_AFTER, TREES_CUT, lightFit, wantsMoreLight } from '../light';

const { species, symbiosis, decks, speciesById } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'backyard_wood')!;
const dealt = longGameIn(deck, species, symbiosis, 'a')!;
const board: Board = { ...dealt, invaders: [], startCover: undefined };
const start: GameState = { ...startGame(board), effort: 100 };
/** Ends turns without deer or a setback */
const wait = (state: GameState, turns: number): GameState => {
  for (let i = 0; i < turns; i++) state = play(board, { ...state, herd: 0, long: { ...state.long!, strikes: 999 } }, { type: 'end' });
  return state;
};
const plant = (id: string) => speciesById.get(`plant_${id}`)!;

describe('the backyard wood', () => {
  it('starts full above and poor below, in deep shade', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e']) {
      const game = startGame(longGameIn(deck, species, symbiosis, seed)!);
      expect(game.light).toBe(DEEP_SHADE);
      expect([...game.patch].sort()).toEqual([...deck.begins_with!.species].sort());
      expect(Object.keys(game.cover).sort()).toEqual([...deck.begins_with!.weeds].sort());
    }
  });

  it('knows who grows in the shade, and who needs sun', () => {
    expect([DEEP_SHADE, DAPPLED, GAPS].map(l => lightFit(plant('red-trillium'), l))).toEqual(['full', 'full', 'full']);
    expect([DEEP_SHADE, DAPPLED, GAPS].map(l => lightFit(plant('goldenrod'), l))).toEqual(['none', 'less', 'full']);
    expect([DEEP_SHADE, DAPPLED, GAPS].map(l => lightFit(plant('white-oak'), l))).toEqual(['full', 'full', 'full']);
    expect(wantsMoreLight(plant('goldenrod'), DAPPLED)).toBe(true);
    expect(canDo({ ...board }, { ...start, row: ['plant_goldenrod'] }, { type: 'add', id: 'plant_goldenrod' })).toBe(false);
  });

  it('opens at once when a tree is cut, at the cost of the tree with the fewest links', () => {
    const tree = treeToCut(board, start)!;
    const links = (id: string) => linksOf(board, start.patch, id).length;
    for (const id of start.patch.filter(i => speciesById.get(i)!.form === 'tree')) expect(links(tree)).toBeLessThanOrEqual(links(id));
    const open = play(board, start, { type: 'fell' });
    expect(open.light).toBe(DAPPLED);
    expect(countOf(board, open, tree)).toBe(countOf(board, start, tree) - TREES_CUT);
    const sunny = play(board, open, { type: 'fell' });
    expect(sunny.light).toBe(GAPS);
    expect(priceOf(board, sunny, { type: 'fell' })).toBeNull();
  });

  it('opens later when a tree is killed standing, and its holes are homes', () => {
    const dying = play(board, start, { type: 'girdle' });
    expect(dying.light).toBe(DEEP_SHADE);
    expect(priceOf(board, dying, { type: 'girdle' })).toBeNull();
    expect(wait(dying, GIRDLED_FALLS_AFTER - 1).light).toBe(DEEP_SHADE);
    const open = wait(dying, GIRDLED_FALLS_AFTER);
    expect(open.light).toBe(DAPPLED);
    expect(open.long!.boxes).toEqual(expect.arrayContaining(board.takesBox!));
  });

  it('closes again a step at a time, and what needs sun goes', () => {
    const open = { ...play(board, play(board, start, { type: 'fell' }), { type: 'fell' }), effort: 100 };
    const sown = { ...open, patch: [...open.patch, 'plant_goldenrod'], count: { ...open.count, plant_goldenrod: 8 } };
    expect(crownsCloseNext(sown)).toBe(CROWNS_CLOSE_AFTER);
    const dappled = wait(sown, CROWNS_CLOSE_AFTER);
    expect(dappled.light).toBe(DAPPLED);
    expect(leftInShade(board, dappled, DEEP_SHADE)).toContain('plant_goldenrod');
    const dark = wait(dappled, CROWNS_CLOSE_AFTER);
    expect(dark.light).toBe(DEEP_SHADE);
    expect(dark.patch).not.toContain('plant_goldenrod');
    expect(crownsCloseNext(dark)).toBeNull();
  });

  it('stays open for good with a plan, from chapter 2 on', () => {
    const open = play(board, start, { type: 'fell' });
    expect(priceOf(board, open, { type: 'gap_plan' })).toBeNull();
    const second = { ...open, effort: 100, long: { ...open.long!, chapter: 2, wentOn: true } };
    expect(priceOf(board, second, { type: 'gap_plan' })).toBe(GAP_PLAN_COST);
    const kept = wait(play(board, second, { type: 'gap_plan' }), 2 * CROWNS_CLOSE_AFTER);
    expect(kept.light).toBe(DAPPLED);
    expect(goalsNow(board, kept).find(g => g.text.includes('light on the floor'))!.met).toBe(true);
  });

  it('lets weeds spread twice as fast in the sun', () => {
    const game = { ...startGame(dealt), effort: 100, herd: 0 };
    const spread = (state: GameState) => play(dealt, state, { type: 'end' }).cover['plant_common-ivy'];
    expect(spread(game)).toBe(2);
    expect(spread(play(dealt, play(dealt, game, { type: 'fell' }), { type: 'fell' }))).toBe(3);
  });

  it('can be sent as a short code, and played by the day', () => {
    const moves: Move[] = [{ type: 'girdle' }, { type: 'end' }, { type: 'end' }, { type: 'end' }];
    const end = moves.reduce((s, m) => play(dealt, s, m), startGame(dealt));
    const code = { place: 'backyard_wood', mode: 'long' as const, seed: 'a', rules: dealt.rules!, moves };
    expect(shortCodeIn(shortLogOf(dealt, end, code), () => dealt)?.moves).toEqual(moves);
    expect(debugLogOf(dealt, end, code)).toContain('light 1 of 2');
    const { board: daily, goal } = puzzleIn(deck, species, symbiosis, '2027-01-02')!;
    expect(startGame(daily).cover).toEqual({ 'plant_common-ivy': 1, 'plant_burning-bush': 1 });
    expect(goal.best).toBeGreaterThan(goal.stars[2]);
  });
});
