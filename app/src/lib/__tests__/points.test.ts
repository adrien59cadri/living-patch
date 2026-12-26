import { describe, expect, it } from 'vitest';
import { STEP_POINTS, buildPuzzle, canAdd, canProtect, foodChains, isOver, play, scoreOf, seededRandom, startGame } from '../game';
import type { GameState, Move } from '../game';
import { GUIDE_CHAIN, guideBoard } from '../guide';
import { explainTurn, partsOf, pointLines, tipFor, turnsOf } from '../points';
import { buildIndexes } from '../../data';
import type { LoadedPack } from '../../data';
import taxaFile from '../../../../pack-tools/taxa.json';
import baseFile from '../../../../pack-tools/packs/0-base.json';

const { species, symbiosis } = buildIndexes([{ ...baseFile, taxa: taxaFile.taxa } as unknown as LoadedPack]);
const puzzles = Array.from({ length: 30 }, (_, i) => buildPuzzle(species, symbiosis, 'northeast_pa', `2027-04-${i}`)!);

/** Careless games, so that plenty goes wrong as well as right. */
function randomGame(index: number) {
  const { board } = puzzles[index];
  const random = seededRandom(`points/${index}`);
  let state = startGame(board);
  const steps: { before: GameState; after: GameState; move: Move }[] = [];
  while (!isOver(state)) {
    const moves: Move[] = state.row.filter(id => canAdd(board, state, id)).flatMap(id => [{ type: 'add', id }, { type: 'add', id }]);
    moves.push({ type: 'wait' }, { type: 'swap' });
    if (state.invaderPresent) moves.push({ type: 'pull' });
    if (canProtect(board, state)) moves.push({ type: 'protect' });
    const move = moves[Math.floor(random() * moves.length)];
    const after = play(board, state, move);
    steps.push({ before: state, after, move });
    state = after;
  }
  return { board, steps, state };
}
const total = (board: Parameters<typeof scoreOf>[0], s: GameState) => scoreOf(board, s.patch, s.held).total;

describe('where points come from', () => {
  it('adds up to exactly what the score changed by, on every turn', () => {
    let losses = 0;
    let held = 0;
    for (let i = 0; i < puzzles.length; i++) {
      const { board, steps, state } = randomGame(i);
      for (const { before, after, move } of steps) {
        const lines = explainTurn(board, before, after, move);
        const change = total(board, after) - total(board, before);
        expect(lines.reduce((sum, l) => sum + (l.points ?? 0), 0)).toBe(change);
        expect(lines.length, 'every turn says something').toBeGreaterThan(0);
        if (change < 0) losses += 1;
        if (after.held && !before.held) held += 1;
      }
      const turns = turnsOf(board, steps.map(s => s.move));
      expect(turns.reduce((sum, t) => sum + t.points, 0)).toBe(total(board, state));
      expect(partsOf(scoreOf(board, state.patch, state.held)).reduce((sum, p) => sum + p.points, 0)).toBe(total(board, state));
    }
    expect(losses).toBeGreaterThan(5);
    expect(held).toBeGreaterThan(0);
  });

  it('names the food chain, from the plant up', () => {
    const board = guideBoard(species, symbiosis)!;
    const patch = [...board.start, ...GUIDE_CHAIN];
    expect(foodChains(board, patch).get(GUIDE_CHAIN[2])).toEqual(GUIDE_CHAIN);
    const lines = pointLines(board, { patch: patch.slice(0, -1), held: false }, { patch, held: false });
    expect(lines[0]).toEqual({ points: STEP_POINTS[2], text: 'Food chain: Common Cattail → Muskrat → American Mink' });
  });

  it('gives the reason when a species goes, once', () => {
    for (let i = 0; i < puzzles.length; i++) {
      const { board, steps } = randomGame(i);
      for (const { before, after, move } of steps) {
        const lines = explainTurn(board, before, after, move);
        for (const { reason } of after.lost.slice(before.lost.length)) expect(lines.some(l => l.text.endsWith(reason))).toBe(true);
        expect(new Set(lines.map(l => l.text)).size).toBe(lines.length);
      }
    }
  });

  it('ends with one thing to try, and says so when there is nothing to add', () => {
    const { board, state } = randomGame(0);
    const { goal } = puzzles[0];
    expect(goal.bestScore.total).toBe(goal.best);
    expect(tipFor(board, state, goal).length).toBeGreaterThan(20);
    expect(tipFor(board, state, { ...goal, best: 0 })).toContain('You matched');
  });
});
