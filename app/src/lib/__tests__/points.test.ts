import { describe, expect, it } from 'vitest';
import { play, startGame } from '../game';
import { isOver, nameOf } from '../ground';
import { STEP_POINTS } from '../numbers';
import { movesFrom } from '../puzzle';
import { seededRandom } from '../random';
import { foodChains, scoreOf, totalOf } from '../score';
import type { GameState, Move } from '../board';
import { GUIDE_CHAIN, guideBoard } from '../guide';
import { chainsOfLoss, couldHaveBeen, explainMove, movesOf, partsOf, pointLines, tipFor } from '../points';
import { puzzleIn } from '../decks';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

const { species, symbiosis, decks: [deck] } = buildIndexes([basePack]);
const puzzles = Array.from({ length: 30 }, (_, i) => puzzleIn(deck, species, symbiosis, `2027-04-${i}`)!);

/** Careless games, so that plenty goes wrong as well as right. */
function randomGame(index: number) {
  const { board } = puzzles[index];
  const random = seededRandom(`points/${index}`);
  let state = startGame(board);
  const steps: { before: GameState; after: GameState; move: Move }[] = [];
  while (!isOver(state)) {
    const moves: Move[] = [...movesFrom(board, state), { type: 'end' }];
    const move = moves[Math.floor(random() * moves.length)];
    const after = play(board, state, move);
    steps.push({ before: state, after, move });
    state = after;
  }
  return { board, steps, state };
}

describe('where points come from', () => {
  it('adds up to exactly what the score changed by, on every move', () => {
    let losses = 0;
    let held = 0;
    let killed = 0;
    for (let i = 0; i < puzzles.length; i++) {
      const { board, steps, state } = randomGame(i);
      for (const { before, after, move } of steps) {
        const lines = explainMove(board, before, after, move);
        const change = totalOf(board, after) - totalOf(board, before);
        expect(lines.reduce((sum, l) => sum + (l.points ?? 0), 0)).toBe(change);
        expect(lines.length, 'every move says something').toBeGreaterThan(0);
        killed += after.lost.slice(before.lost.length).filter(l => l.reason.startsWith('was killed by')).length;
        if (change < 0) losses += 1;
        if (after.held && !before.held) held += 1;
      }
      const records = movesOf(board, steps.map(s => s.move));
      expect(records.reduce((sum, t) => sum + t.points, 0)).toBe(totalOf(board, state));
      expect(partsOf(scoreOf(board, state.patch, state)).reduce((sum, p) => sum + p.points, 0)).toBe(totalOf(board, state));
    }
    expect(losses).toBeGreaterThan(5);
    expect(held).toBeGreaterThan(0);
    expect(killed, 'pests were part of it').toBeGreaterThan(0);
  });

  it('names the food chain, from the plant up', () => {
    const board = guideBoard(species, symbiosis)!;
    const patch = [...board.start, ...GUIDE_CHAIN];
    expect(foodChains(board, patch).get(GUIDE_CHAIN[2])).toEqual(GUIDE_CHAIN);
    const lines = pointLines(board, { patch: patch.slice(0, -1), held: false, wished: false, cover: {} }, { patch, held: false, wished: false, cover: {} });
    expect(lines[0]).toMatchObject({ points: STEP_POINTS[2], text: 'Food chain: Common Cattail → Muskrat → American Mink' });
  });

  it('sums up what caused what', () => {
    const { board } = puzzles[0];
    const [a, b, c, d] = board.deck;
    const name = (id: string) => nameOf(board, id);
    const lost = [{ id: a, reason: 'was eaten by deer' }, { id: d, reason: 'was eaten by deer' }, { id: b, reason: 'left', after: [a] }, { id: c, reason: 'left', after: [b] }];
    expect(chainsOfLoss(board, lost)).toEqual([`${name(a)} was eaten by deer → ${name(b)} and ${name(c)} left`]);
  });

  it('gives the reason when a species goes, once', () => {
    for (let i = 0; i < puzzles.length; i++) {
      const { board, steps } = randomGame(i);
      for (const { before, after, move } of steps) {
        const lines = explainMove(board, before, after, move);
        for (const { reason } of after.lost.slice(before.lost.length)) expect(lines.some(l => l.text.endsWith(reason))).toBe(true);
        expect(new Set(lines.map(l => l.text)).size).toBe(lines.length);
      }
    }
  });

  it('ends with one thing to try, and says so when there is nothing to add', () => {
    const { board, state } = randomGame(0);
    const { goal } = puzzles[0];
    expect(couldHaveBeen(board, goal)).toContain(`${goal.best} points were possible here`);
    expect(tipFor(board, state, goal).length).toBeGreaterThan(20);
    expect(tipFor(board, state, { ...goal, best: 0 })).toContain('You matched');
  });
});

describe('what a score line lights up', () => {
  it('names only species in the patch, joined by links that are there', () => {
    let marked = 0;
    for (let i = 0; i < 10; i++) {
      const { board, steps } = randomGame(i);
      for (const { before, after, move } of steps) {
        for (const { points, marks } of explainMove(board, before, after, move)) {
          if (!marks || (points ?? 0) <= 0) continue;
          marked += 1;
          for (const id of [...marks.species, marks.on!]) expect(after.patch).toContain(id);
          for (const [a, b] of marks.links) {
            expect(board.links.some(l => (l.from === a && l.to === b) || (l.from === b && l.to === a)), `${a} and ${b}`).toBe(true);
          }
        }
      }
    }
    expect(marked).toBeGreaterThan(20);
  });
});
