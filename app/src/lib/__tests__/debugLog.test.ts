import { describe, expect, it } from 'vitest';
import { codeIn, debugLogOf, shortCodeIn, shortLogOf } from '../debugLog';
import { longGameIn } from '../decks';
import { play, replay, startGame } from '../game';
import { canAdd } from '../prices';
import { totalOf } from '../score';
import type { Move } from '../board';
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

it('reproduces the rules 24 example in docs/simulation.md', () => {
  const deck = decks.find(d => d.id === 'pennypack')!;
  const board = longGameIn(deck, species, symbiosis, 'long-guide', 24)!;
  const code = shortCodeIn('Short code: pennypack/long/long-guide/24/a0e3', () => board)!;
  expect(code.moves[0]).toEqual({ type: 'add', id: 'plant_yellow-trout-lily' });
  let state = startGame(board);
  const trace = code.moves.map(move => {
    state = play(board, state, move);
    return [state.turn + 1, state.effort, state.patch.length, state.cover['plant_japanese-knotweed'] ?? 0, totalOf(board, state)];
  });
  expect(trace).toEqual([
    [1, 4, 5, 0, 2],
    [2, 8, 5, 0, 2],
    [3, 12, 5, 1, 0],
    [4, 16, 5, 2, -2],
  ]);
});
