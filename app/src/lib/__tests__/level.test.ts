import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { codeIn, debugLogOf } from '../debugLog';
import { longGameIn, wildGameIn } from '../decks';
import { HERD_BREEDS_AT, breedsAt, play, startGame } from '../game';
import { newSeed } from '../gameStorage';
import { LEVELS, LEVEL_IDS, levelOf } from '../level';
import { SLOW_DEER, isSlowSeed } from '../slow';

const { species, symbiosis, decks } = buildIndexes([basePack]);

describe('the difficulty of a long game', () => {
  it('is part of the seed, beside the pace and the start', () => {
    for (const level of LEVEL_IDS) for (const isSlow of [false, true]) {
      const seed = newSeed('flood', isSlow, level);
      expect(levelOf(seed)).toBe(level);
      expect(isSlowSeed(seed)).toBe(isSlow);
      expect(longGameIn(decks[0], species, symbiosis, seed)!.level).toBe(level === 'usual' ? undefined : level);
    }
    expect(newSeed()).toMatch(/^long-[a-z0-9]{1,5}$/);
    for (const seed of ['long-abcde', 'slow-abcde', '2026-12-28', 'long-abcde~flood']) expect(levelOf(seed)).toBe('usual');
  });

  it('changes how fast trouble comes, and nothing in the usual game', () => {
    const of = (seed: string, rules?: number) => wildGameIn(decks[0], species, symbiosis, seed, rules)!;
    expect(breedsAt(of('long-abcde'))).toBe(HERD_BREEDS_AT);
    expect(breedsAt(of('long-gentle-abcde'))).toBe(2 * HERD_BREEDS_AT);
    expect(breedsAt(of('long-hard-abcde'))).toBe(HERD_BREEDS_AT / 2);
    // A slower game that was begun before rules 20 keeps its fast deer, or it would not play back
    expect(breedsAt(of('slow-abcde', 19))).toBe(HERD_BREEDS_AT);
    expect(breedsAt(of('slow-abcde'))).toBe(SLOW_DEER * HERD_BREEDS_AT);
    for (const level of LEVEL_IDS) {
      const { invaders } = of(newSeed(undefined, false, level));
      expect(invaders[1].arrives - invaders[0].arrives).toBe(LEVELS[level].invaderEvery);
      expect(invaders[0].every).toBe(invaders.length * LEVELS[level].invaderEvery);
    }
  });

  it('is kept in the log', () => {
    const board = longGameIn(decks[0], species, symbiosis, 'long-hard-abcde')!;
    const code = { place: 'pennypack', mode: 'long' as const, seed: board.seed, rules: board.rules, moves: [{ type: 'end' as const }] };
    expect(levelOf(codeIn(debugLogOf(board, play(board, startGame(board), { type: 'end' }), code))!.seed)).toBe('hard');
  });
});
