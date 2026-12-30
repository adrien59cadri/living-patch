import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { goalsNow } from '../chapters';
import { shortCodeIn, shortLogOf } from '../debugLog';
import { longGameIn, startOf, wildGameIn } from '../decks';
import { play, startGame } from '../game';
import { hasGround, isOver } from '../ground';
import { unmetNeeds } from '../needs';
import { canDo } from '../prices';
import type { Move } from '../board';
import { newSeed } from '../gameStorage';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const end: Move = { type: 'end' };
const starts = decks.flatMap(deck => (deck.starts ?? []).map(start => [`${deck.id} ${start.id}`, deck, start] as const));

describe('other ways a long game can begin', () => {
  it('are there for the valley, the meadow and the pond', () => {
    expect(starts.map(([name]) => name)).toEqual(['pennypack flood', 'pennypack deer', 'beaver_pond broken_dam', 'beaver_pond reeds', 'meadow lawn', 'meadow overgrown', 'upper_pennypack deer', 'pennypack_mouth bank', 'pennypack_mouth mulberry', 'worn_field fallow', 'worn_field seeded']);
  });

  it.each(starts)('begin with what the pack says, and nothing that has to leave at once: %s', (_, deck, start) => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
      for (const deal of [longGameIn, wildGameIn]) {
        const board = deal(deck, species, symbiosis, `${seed}~${start.id}`)!;
        const state = startGame(board);
        // A pond is never without algae, which nobody has to add
        expect(state.patch.filter(id => !board.comers?.includes(id)).sort()).toEqual([...start.species].sort());
        expect(Object.keys(state.cover).sort()).toEqual([...(start.weeds ?? [])].sort());
        for (const id of state.patch) expect([id, hasGround(board, state, id), unmetNeeds(board, state.patch, id)]).toEqual([id, true, []]);
        if (start.herd) expect(state.herd).toBe(start.herd);
        if (start.water !== undefined) expect(state.water).toBe(start.water);
        if (start.woody !== undefined) expect(state.woody).toBe(start.woody);
        if (start.land) expect(board.setting.id).toBe(start.land);
        if (start.setback) expect(board.setback.id).toBe(start.setback);
        expect(board.chapters![0].name).toBe(start.name);
        const goals = board.chapters!.map(c => c.goals.map(g => g.kind));
        expect(goals[0][0]).toBe(start.goal);
        if (start.goal !== 'open' && start.goal !== 'clear') expect(goals[1]).not.toContain(start.goal);
        expect(new Set(goals[1]).size).toBe(3);
        expect(state.row.some(id => canDo(board, state, { type: 'add', id })), 'something can be added at once').toBe(true);
      }
    }
  });

  it.each(starts)('are not won by doing nothing: %s', (_, deck, start) => {
    for (const seed of ['a', 'b', 'c']) {
      const board = wildGameIn(deck, species, symbiosis, `${seed}~${start.id}`)!;
      let state = startGame(board);
      for (let turn = 0; turn < 30; turn++) state = play(board, state, end);
      expect(isOver(state)).toBe(false);
    }
  });

  it('are part of the seed, so a short code brings them back', () => {
    const [, deck, start] = starts[0];
    const seed = newSeed(start.id);
    expect(startOf(deck, seed)).toBe(start);
    expect(startOf(deck, newSeed())).toBeUndefined();
    const board = wildGameIn(deck, species, symbiosis, seed)!;
    const moves: Move[] = [{ type: 'pull', id: start.weeds![0] }, end];
    const state = moves.reduce((s, m) => play(board, s, m), startGame(board));
    expect(state.cover[start.weeds![0]]).toBeUndefined();
    const code = shortCodeIn(shortLogOf(board, state, { place: deck.id, mode: 'wild', seed, rules: board.rules, moves }), c => wildGameIn(deck, species, symbiosis, c.seed, c.rules, c.help));
    expect(code).toEqual({ place: deck.id, mode: 'wild', seed, rules: board.rules, moves });
  });

  it('count the deer, and the grasses and wildflowers', () => {
    const at = (id: string) => { const [, deck, start] = starts.find(([, , s]) => s.id === id)!; return longGameIn(deck, species, symbiosis, `a~${start.id}`)!; };
    const deer = at('deer');
    const many = startGame(deer);
    expect(goalsNow(deer, many)[0]).toMatchObject({ met: false, progress: '6 now' });
    expect(goalsNow(deer, { ...many, herd: 2 })[0].met).toBe(true);
    const lawn = at('lawn');
    const bare = startGame(lawn);
    expect(goalsNow(lawn, bare)[0].progress).toMatch(/^0 of/);
    // The oak does not count
    expect(goalsNow(lawn, { ...bare, patch: [...bare.patch, 'plant_little-bluestem'] })[0].progress).toMatch(/^1 of/);
  });

  it('updates the broken dam job only for the new rules', () => {
    const [, deck, start] = starts.find(([, , s]) => s.goal === 'settle_water')!;
    const old = longGameIn(deck, species, symbiosis, `a~${start.id}`, 26)!;
    const current = longGameIn(deck, species, symbiosis, `a~${start.id}`, 27)!;
    expect(old.chapters![0].job).toBe(start.job);
    expect(current.chapters![0].job).toBe('Bring back the beavers and the water.');
  });
});
