import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { goalsNow, helpsGoal } from '../chapters';
import { longGameIn } from '../decks';
import { movesOnNext, play, startGame } from '../game';
import { canLive } from '../needs';
import { isUnhunted } from '../population';
import type { GameState } from '../board';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const pond = decks.find(d => d.id === 'beaver_pond')!;
const BEAVER = 'mammal_beaver';
const near = (state: GameState) => [...state.row, ...state.deck.slice(0, 5)];

describe('answers to a problem', () => {
  it('brings a beaver back soon after it was swapped away, from rules 12', () => {
    // From a report: the beaver was on offer on turn 1, swapped away, and not seen again before turn 18
    const swapped = (rules?: number) => {
      const board = longGameIn(pond, species, symbiosis, 'long-te841', rules)!;
      const start = startGame(board);
      expect(start.row).toContain(BEAVER);
      return play(board, start, { type: 'swap' });
    };
    expect(near(swapped())).toContain(BEAVER);
  });

  it('keeps a hunter near for whatever nothing here hunts, and does not let it make way', () => {
    let seen = 0;
    for (const deck of decks) for (const seed of ['a', 'b', 'c', 'd']) {
      const board = longGameIn(deck, species, symbiosis, seed)!;
      const start = startGame(board);
      const wild = board.deck.find(id => board.speciesById.get(id)!.outbreaks && board.hunters.has(id))!;
      const food = board.needs.get(wild)!.flatMap(n => n.providers);
      const patch = [...new Set([...start.patch, ...food.slice(0, 3), wild])];
      const without = (ids: string[]) => ids.filter(id => !patch.includes(id));
      const before = { ...start, patch, row: without(start.row), deck: without(start.deck), effort: 5, count: Object.fromEntries(patch.map(id => [id, 5])) };
      if (!isUnhunted(board, patch, wild)) continue;
      const after = play(board, before, { type: 'swap' });
      const hunters = board.hunters.get(wild)!.filter(id => canLive(board, after, id) && !patch.includes(id));
      if (hunters.length === 0 || !hunters.some(id => [...after.row, ...after.deck].includes(id))) continue;
      seen++;
      expect(near(after).some(id => hunters.includes(id)), `${deck.id} ${seed}`).toBe(true);
      const offered = { ...after, row: [hunters[0], ...after.row.filter(id => id !== hunters[0]).slice(0, 4)], deck: after.deck.filter(id => id !== hunters[0]) };
      expect(movesOnNext(board, offered)).not.toBe(hunters[0]);
    }
    expect(seen).toBeGreaterThan(4);
  });
});

describe('cards that count for a goal', () => {
  it('are the hunters in the second chapter of a wet place, until there are enough', () => {
    const board = longGameIn(pond, species, symbiosis, 'a')!;
    const start = startGame(board);
    const [hunter, ...others] = board.topHunters!;
    expect(helpsGoal(board, start, hunter)).toBe(false);
    const second: GameState = { ...start, long: { ...start.long!, chapter: 2, wentOn: true } };
    expect(helpsGoal(board, second, hunter)).toBe(true);
    expect(helpsGoal(board, second, board.start[0])).toBe(false);
    const enough: GameState = { ...second, patch: [...second.patch, ...others] };
    expect(goalsNow(board, enough)[0].met).toBe(true);
    expect(helpsGoal(board, enough, hunter)).toBe(false);
  });
});
