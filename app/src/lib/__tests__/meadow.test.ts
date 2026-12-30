import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, puzzleIn, wildGameIn } from '../decks';
import { lostNext, play, startGame } from '../game';
import { countOf, isPlant } from '../ground';
import { nextStep } from '../habitatSteps';
import { closesNext, hurtByMowing, leftAt } from '../landSteps';
import { MOW_PLAN_COST, THRIVING_AT } from '../numbers';
import { canDo } from '../prices';
import type { Board, GameState, Move } from '../board';
import { CLOSES_EVERY, OPEN, SHADY_WOODS, THICKET, VOLES_HOLD, WOOD_CLOSES_EVERY, YOUNG_WOODS, grownFit, growthFit, isOpenLife, ladderOf } from '../land';
import { LONG_RULES, THICKET_PLANT_RULES, WOOD_RULES } from '../rules';

const { species, symbiosis, decks, speciesById } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'meadow')!;
const VOLE = 'mammal_meadow-vole';
const BLUESTEM = 'plant_little-bluestem';
const board: Board = { ...longGameIn(deck, species, symbiosis, 'a', THICKET_PLANT_RULES - 1)!, invaders: [] };
const start = startGame(board);
/** Ends turns without deer or a setback */
const wait = (state: GameState, turns: number): GameState => {
  for (let i = 0; i < turns; i++) state = play(board, { ...state, herd: 0, long: { ...state.long!, strikes: 999 } }, { type: 'end' });
  return state;
};
const withThese = (state: GameState, count: Record<string, number>): GameState =>
  ({ ...state, patch: [...new Set([...state.patch, ...Object.keys(count)])], count: { ...state.count, ...count } });

describe('the meadow', () => {
  it('starts open, and shrubs and trees close in until it is young woods', () => {
    expect(start.woody).toBe(OPEN);
    expect(closesNext(board, start)).toBe(CLOSES_EVERY);
    expect(wait(start, CLOSES_EVERY).woody).toBe(1);
    const woods = wait(start, 3 * CLOSES_EVERY + 5);
    expect(woods.woody).toBe(YOUNG_WOODS);
    expect(woods.patch.filter(id => growthFit(speciesById.get(id)!, YOUNG_WOODS) === 'none')).toEqual([]);
    expect(closesNext(board, woods)).toBeNull();
  });

  it('goes on to shady woods under the future wood rules, a step every 8 turns after the thicket', () => {
    expect(LONG_RULES).toBeLessThan(WOOD_RULES);
    expect(start.goesOn).toBeUndefined();
    const later = { ...board, rules: WOOD_RULES };
    let state: GameState = { ...startGame(later), woody: THICKET, turn: 2 * CLOSES_EVERY };
    expect(closesNext(later, state)).toBe(2 * WOOD_CLOSES_EVERY);
    state = { ...state, woody: YOUNG_WOODS, turn: 2 * WOOD_CLOSES_EVERY };
    expect(closesNext(later, state)).toBe(3 * WOOD_CLOSES_EVERY);
    for (let i = 0; i < WOOD_CLOSES_EVERY; i++) state = play(later, { ...state, herd: 0, long: { ...state.long!, strikes: 999 } }, { type: 'end' });
    expect(state.woody).toBe(SHADY_WOODS);
    expect(state.news.join(' ')).toContain('This is now shady woods.');
    expect(state.patch.filter(id => ladderOf(state)!.fit(speciesById.get(id)!, SHADY_WOODS) === 'none')).toEqual([]);
    expect(closesNext(later, state)).toBeNull();
  });

  it('sorts plants by light on the ladder that goes on to a wood, at every step', () => {
    const steps = [OPEN, 1, THICKET, YOUNG_WOODS, SHADY_WOODS];
    const fits = (form: string, light?: string[], habitat = ['meadow']) =>
      steps.map(step => grownFit({ ...speciesById.get(BLUESTEM)!, form, light, habitat } as never, step));
    expect(fits('grass', ['sun'])).toEqual(['full', 'full', 'less', 'less', 'none']);
    expect(fits('grass', ['part_shade'])).toEqual(['less', 'full', 'full', 'full', 'less']);
    expect(fits('grass', ['shade'])).toEqual(['none', 'less', 'less', 'full', 'full']);
    // Trees and shrubs, and a plant whose light is not known, go by where they live
    for (const [form, light] of [['shrub', ['sun']], ['grass', undefined]] as const) {
      expect(fits(form, light as string[] | undefined)).toEqual(steps.map(step => growthFit({ ...speciesById.get(BLUESTEM)!, form, light, habitat: ['meadow'] } as never, step)));
    }
    expect(ladderOf({ woody: OPEN })!.fit).toBe(growthFit);
    expect(ladderOf({ woody: OPEN, goesOn: true })!.fit).toBe(grownFit);
  });

  it('loses life of open land to the trees, and says which', () => {
    const state = { ...withThese(start, { [BLUESTEM]: 9 }), woody: THICKET, turn: CLOSES_EVERY - 1 };
    expect(leftAt(board, state, YOUNG_WOODS)).toContain(BLUESTEM);
    const after = wait(state, 1);
    expect(after.patch).not.toContain(BLUESTEM);
    expect(after.lost.find(l => l.id === BLUESTEM)!.reason).toContain('trees took over');
  });

  it('closes in half as fast where many voles live, but not once there is a thicket', () => {
    const few = withThese(start, { [VOLE]: VOLES_HOLD - 1 });
    const many = withThese(start, { [VOLE]: VOLES_HOLD });
    expect(closesNext(board, few)).toBe(CLOSES_EVERY);
    expect(closesNext(board, many)).toBe(2 * CLOSES_EVERY);
    expect(closesNext(board, { ...many, woody: THICKET })).toBe(CLOSES_EVERY);
  });

  it('lets a crowded native meadow slow, but not stop, closing in', () => {
    const current = { ...board, rules: THICKET_PLANT_RULES };
    const plants = [...board.speciesById.values()].filter(sp => isPlant(sp) && isOpenLife(sp) && !sp.status).slice(0, 6);
    expect(plants).toHaveLength(6);
    const crowded = { ...start, patch: plants.map(sp => sp.id), count: Object.fromEntries(plants.map(sp => [sp.id, THRIVING_AT])) };
    expect(closesNext(board, crowded)).toBe(CLOSES_EVERY);
    expect(closesNext(current, crowded)).toBe(2 * CLOSES_EVERY);
    expect(closesNext(current, { ...crowded, woody: THICKET })).toBe(CLOSES_EVERY);
    const sparse = { ...crowded, patch: crowded.patch.filter(id => id !== plants[0].id) };
    expect(closesNext(current, sparse)).toBe(CLOSES_EVERY);
  });

  it('warns of one meadow plant at a time, and mowing stops the loss', () => {
    const plants = [...board.speciesById.values()].filter(sp => isPlant(sp) && isOpenLife(sp) && !sp.status).slice(0, 2);
    const animal = [...board.speciesById.values()].find(sp => !isPlant(sp) && isOpenLife(sp))!;
    const current = { ...board, rules: THICKET_PLANT_RULES, needs: new Map() };
    const patch = [...plants.map(sp => sp.id), animal.id];
    const state = { ...start, patch, count: Object.fromEntries(patch.map(id => [id, 6])), woody: THICKET,
      turn: 3 * CLOSES_EVERY - 1, effort: 50, herd: 0, long: { ...start.long!, strikes: 999 } };
    expect(lostNext(current, state)).toContain(plants[0].id);
    const after = play(current, state, { type: 'end' });
    expect(after.woody).toBe(YOUNG_WOODS);
    expect(after.patch).not.toContain(plants[0].id);
    expect(after.patch).toContain(plants[1].id);
    expect(after.patch).toContain(animal.id);
    expect(nextStep(current, state)!.effects).toContain('No longer fits');
    expect(nextStep(current, state)!.effects).not.toContain('Would leave');
    const mown = play(current, state, { type: 'mow_part' });
    expect(lostNext(current, mown)).not.toContain(plants[0].id);
    const planned = { ...state, long: { ...state.long, hasMowing: true } };
    expect(lostNext(current, planned)).not.toContain(plants[0].id);
    const afterPlan = play(current, planned, { type: 'end' });
    expect(afterPlan.woody).toBe(THICKET - 1);
    expect(afterPlan.patch).toContain(plants[0].id);

    const dependent = { ...current, needs: new Map([[animal.id, [{ kind: 'food' as const, phrase: 'eats', providers: [plants[0].id] }]]]) };
    expect(lostNext(dependent, state)).toContain(animal.id);
    expect(play(dependent, state, { type: 'end' }).patch).not.toContain(animal.id);
  });

  it('can be mown in part without harm, or all at once at a price', () => {
    const state = { ...withThese(start, { [BLUESTEM]: 8, 'plant_common-milkweed': 8, 'insect_monarch-butterfly': 8 }), woody: THICKET, effort: 50 };
    const part = play(board, state, { type: 'mow_part' });
    expect(part.woody).toBe(1);
    expect(part.count).toEqual(state.count);
    const all = play(board, state, { type: 'mow' });
    expect(all.woody).toBe(OPEN);
    expect(hurtByMowing(board, state)).toContain('insect_monarch-butterfly');
    expect(countOf(board, all, 'insect_monarch-butterfly')).toBe(4);
    expect(countOf(board, all, BLUESTEM)).toBe(8);
    expect(all.patch).toEqual(state.patch);
  });

  it('stays open for good once a third is mown each year, from chapter 2 on', () => {
    const plan: Move = { type: 'mow_plan' };
    expect(canDo(board, { ...start, effort: 99 }, plan)).toBe(false);
    const state = { ...start, effort: MOW_PLAN_COST, woody: YOUNG_WOODS, long: { ...start.long!, chapter: 2, wentOn: true } };
    const later = wait(play(board, state, plan), 4 * CLOSES_EVERY);
    expect(later.woody).toBe(1);
  });

  it('is short of nothing it asks for, and has no pond or dam', () => {
    for (const seed of ['a', 'b', 'c', 'd']) {
      const b = longGameIn(deck, species, symbiosis, seed)!;
      const all = [...b.start, ...b.deck, ...b.chapters!.flatMap(c => c.brings)];
      expect(b.pondLife).toEqual([]);
      expect(b.wetLife).toBeUndefined();
      expect(b.chapters![1].name).toBe('Keep it open');
      expect(all.filter(id => b.speciesById.get(id)!.form === 'fish')).toEqual([]);
      for (const goal of b.chapters!.flatMap(c => c.goals)) if ('count' in goal) expect(goal.count).toBeGreaterThan(0);
    }
  });

  it('works as a daily puzzle too, and where animals come by themselves', () => {
    for (const seed of ['2026-12-27', '2026-12-28', '2026-12-29']) expect(puzzleIn(deck, species, symbiosis, seed)).not.toBeNull();
    const wild = wildGameIn(deck, species, symbiosis, 'a')!;
    let state = startGame(wild);
    for (let i = 0; i < 25; i++) {
      state = play(wild, state, { type: 'end' });
      expect(state.row.every(id => isPlant(speciesById.get(id)!))).toBe(true);
    }
  });
});
