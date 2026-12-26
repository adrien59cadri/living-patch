import { describe, expect, it } from 'vitest';
import { atLevel, dailySeed, incomeOf, startGame, starsFor } from '../game';
import { PLACES, puzzleFrom, puzzleIn } from '../places';
import { buildIndexes } from '../../data';
import type { LoadedPack } from '../../data';
import taxaFile from '../../../../pack-tools/taxa.json';
import baseFile from '../../../../pack-tools/packs/0-base.json';

const { species, symbiosis } = buildIndexes([{ ...baseFile, taxa: taxaFile.taxa } as unknown as LoadedPack]);

describe('levels', () => {
  it('change only the effort, order the best scores, and keep every star in reach', () => {
    const best = { easy: 0, normal: 0, hard: 0 };
    for (let day = 1; day <= 12; day++) {
      const normal = puzzleIn(PLACES[0], species, symbiosis, dailySeed(new Date(2027, 2, day)))!;
      for (const level of ['easy', 'normal', 'hard'] as const) {
        const { board, goal } = atLevel(normal, level);
        const start = startGame(board);
        expect([start.effort, incomeOf(board, start)]).toEqual({ easy: [8, 6], normal: [5, 4], hard: [4, 3] }[level]);
        expect([board.start, board.deck, board.wish]).toEqual([normal.board.start, normal.board.deck, normal.board.wish]);
        expect(starsFor(goal, goal.best), `${level}, day ${day}`).toBe(3);
        best[level] += goal.best;
      }
    }
    expect(best.easy).toBeGreaterThan(best.normal * 1.2);
    expect(best.hard).toBeLessThan(best.normal * 0.9);
  });

  it('are found again from the seed in a shared game', () => {
    const { board } = atLevel(puzzleIn(PLACES[0], species, symbiosis, '2027-03-03')!, 'hard');
    expect(puzzleFrom(board.seed, PLACES, species, symbiosis)!.board).toMatchObject({ seed: board.seed, level: 'hard', deck: board.deck });
    expect(puzzleFrom('2027-03-03~brutal', PLACES, species, symbiosis)).toBeNull();
    expect(puzzleFrom('2027-03-03@nowhere', PLACES, species, symbiosis)).toBeNull();
  });
});
