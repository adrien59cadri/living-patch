import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data/index';
import { basePack } from '../../test/realData';
import { couldCome, handOrder } from '../ahead';
import { codeIn, debugLogOf, shortCodeIn, shortLogOf } from '../debugLog';
import { longGameIn } from '../decks';
import { play, startGame } from '../game';
import { countOf } from '../ground';
import { canLive } from '../needs';
import { RAISE_SCARCEST } from '../numbers';
import { raisable, raisedNext } from '../nursery';
import { canDo } from '../prices';
import type { Move } from '../board';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const boards = decks.map(deck => longGameIn(deck, species, symbiosis, 'ahead')!);

describe('planning ahead', () => {
  it('keeps a card that cannot be added yet among the first two, and changes nothing else', () => {
    for (const board of boards) {
      let state = startGame(board);
      for (let turn = 0; turn < 8; turn++) {
        const shown = handOrder(board, state);
        expect([...shown].sort()).toEqual([...state.row].sort());
        if (state.row.some(id => !canLive(board, state, id))) expect(shown.slice(0, 2).some(id => !canLive(board, state, id))).toBe(true);
        for (const id of state.row) state = play(board, state, { type: 'add', id });
        state = play(board, state, { type: 'end' });
      }
    }
  });

  it('separates what one more card would open from the rest of the pile', () => {
    for (const board of boards) {
      const state = startGame(board);
      const { ready, close, far } = couldCome(board, state);
      expect(ready + close.length + far.length).toBe(state.deck.length);
      expect(new Set([...close.map(entry => entry.id), ...far]).size).toBe(close.length + far.length);
      for (const { id, needs, pull } of close) {
        expect(canLive(board, state, id)).toBe(false);
        expect(needs.length > 0 || !!pull).toBe(true);
        expect(new Set(needs.map(n => [...n].sort().join())).size).toBe(needs.length);
        for (const providers of needs) {
          expect(providers.length).toBeGreaterThan(0);
          expect(providers.every(p => canLive(board, state, p))).toBe(true);
        }
      }
    }
  });
});

describe('the nursery', () => {
  const board = boards[0];
  let start = startGame(board);
  for (const id of start.row) start = play(board, start, { type: 'add', id });
  const state = { ...start, long: { ...start.long!, hasNursery: true } };
  const plants = raisable(board, state);

  it('raises the scarcest plant until one is chosen, and goes back when asked', () => {
    const scarcest = raisedNext(board, state)!;
    const other = [...plants].reverse().find(id => id !== scarcest)!;
    expect(countOf(board, state, scarcest)).toBeLessThanOrEqual(countOf(board, state, other));
    const chosen = play(board, state, { type: 'raise', id: other });
    expect(raisedNext(board, chosen)).toBe(other);
    expect(chosen.effort).toBe(state.effort);
    expect(canDo(board, chosen, { type: 'raise', id: other })).toBe(false);
    expect(raisedNext(board, play(board, chosen, { type: 'raise', id: RAISE_SCARCEST }))).toBe(scarcest);
  });

  it('takes another plant while the chosen one is gone', () => {
    const chosen = play(board, state, { type: 'raise', id: plants[0] });
    expect(raisedNext(board, { ...chosen, patch: chosen.patch.filter(id => id !== plants[0]) })).not.toBe(plants[0]);
  });

  it('is not chosen for without a nursery', () => {
    expect(canDo(board, start, { type: 'raise', id: plants[0] })).toBe(false);
  });

  it('keeps its letter in replay codes', () => {
    const moves: Move[] = [{ type: 'end' }];
    const code = { place: decks[0].id, mode: 'long' as const, seed: board.seed, rules: board.rules, moves };
    const end = play(board, startGame(board), moves[0]);
    expect(codeIn(debugLogOf(board, end, code))?.moves).toEqual(moves);
    expect(shortCodeIn(shortLogOf(board, end, code), () => board)?.moves).toEqual(moves);
  });
});
