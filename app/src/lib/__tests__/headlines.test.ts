import { describe, expect, it } from 'vitest';
import { longGameIn, puzzleIn } from '../decks';
import { play, startGame } from '../game';
import { nameOf } from '../ground';
import { canAdd } from '../prices';
import type { GameState, Move } from '../board';
import { headlinesOf } from '../headlines';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const board = longGameIn(decks[0], species, symbiosis, 'headlines')!;

describe('the headlines of a turn', () => {
  const turns: [GameState, GameState][] = [];
  let state = startGame(board);
  while (state.turn < 50 && !state.long!.stood) {
    const card = state.row.find(id => canAdd(board, state, id));
    const move: Move = card ? { type: 'add', id: card } : { type: 'end' };
    const next = play(board, state, move);
    if (move.type === 'end') turns.push([state, next]);
    state = next;
  }

  it('are one to three, and start with a loss when there is one', () => {
    let losses = 0;
    for (const [before, after] of turns) {
      const lines = headlinesOf(board, before, after);
      expect(lines.length).toBeGreaterThan(0);
      expect(lines.length).toBeLessThanOrEqual(3);
      expect(new Set(lines.map(l => l.text)).size).toBe(lines.length);
      if (after.lost.length === before.lost.length) continue;
      losses += 1;
      expect(lines[0].tone).toBe('bad');
    }
    // Nobody looks after this patch, so plenty goes wrong
    expect(losses).toBeGreaterThan(3);
  });

  it('say what an invader threatens when it comes', () => {
    const [before, after] = turns.find(([b, a]) => a.lost.length === b.lost.length && Object.keys(a.cover).some(id => !b.cover[id]))!;
    const id = Object.keys(after.cover).find(i => !before.cover[i])!;
    expect(headlinesOf(board, before, after)[0].text).toContain(nameOf(board, id));
  });

  it('call a turn quiet when nothing much happened', () => {
    const [before] = turns[0];
    expect(headlinesOf(board, before, before)).toEqual([expect.objectContaining({ tone: 'calm', text: expect.stringContaining('A quiet turn') })]);
    const plant = before.patch.find(id => id.startsWith('plant_'))!;
    const fewer: GameState = { ...before, herd: 0, cover: {}, count: { ...before.count, [plant]: before.count[plant] - 1 } };
    expect(headlinesOf(board, before, fewer).map(h => h.text)).toEqual([`Fewer ${nameOf(board, plant)} than before`]);
  });
});

it.each([
  ['2027-01-02~deer', 'Daily goal met'],
  ['2027-01-02', 'Your wish came true'],
])('names the correct milestone in the turn record for %s', (seed, text) => {
  const { board, goal } = puzzleIn(decks[0], species, symbiosis, seed)!;
  expect(goal.end.wished).toBe(true);
  const before = { ...goal.end, turn: goal.end.turn - 1, wished: false };
  const lines = headlinesOf(board, before, goal.end);
  expect(lines.find(line => line.icon === '✨')?.text).toBe(text);
});
