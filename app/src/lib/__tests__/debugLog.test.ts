import { describe, expect, it } from 'vitest';
import { codeIn, debugLogOf, shortCodeIn, shortLogOf } from '../debugLog';
import { longGameIn } from '../decks';
import { canAdd, play, replay, startGame } from '../game';
import type { Move } from '../game';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

const { species, symbiosis, decks } = buildIndexes([basePack]);

describe('the detailed log', () => {
  const board = longGameIn(decks[0], species, symbiosis, 'debug')!;
  let state = startGame(board);
  const moves: Move[] = [];
  while (state.turn < 12) {
    const card = state.row.find(id => canAdd(board, state, id));
    const move: Move = card ? { type: 'add', id: card } : { type: 'end' };
    moves.push(move);
    state = play(board, state, move);
  }
  const log = debugLogOf(board, state, { place: decks[0].id, mode: 'long', seed: board.seed, rules: board.rules, moves });

  it('holds all it takes to play the game again', () => {
    const code = codeIn(`Hi, look at this\n${log}\nthanks`)!;
    const place = decks.find(d => d.id === code.place)!;
    expect(replay(longGameIn(place, species, symbiosis, code.seed, code.rules)!, code.moves)).toEqual(state);
  });

  it('has a short form that is enough to play the game again', () => {
    const short = shortLogOf(board, state, { place: decks[0].id, mode: 'long', seed: board.seed, rules: board.rules, moves });
    const code = shortCodeIn(`Look\n${short}\n`, c => longGameIn(decks.find(d => d.id === c.place)!, species, symbiosis, c.seed, c.rules));
    expect(code!.moves).toEqual(moves);
    expect(replay(board, code!.moves)).toEqual(state);
    expect(short).toContain(`turn ${state.turn + 1}, ${state.patch.length} species`);
    expect(short.length).toBeLessThan(200);
  });

  it('has the first turn, and how things stand', () => {
    expect(log).toContain('Turn 1: ');
    expect(log).toContain(`Now: turn ${state.turn + 1}, effort ${state.effort}`);
    expect(codeIn('Build a Patch, no code')).toBeNull();
  });
});
