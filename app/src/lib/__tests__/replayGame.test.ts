import { expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, francePack } from '../../test/realData';
import { debugLogOf, shortLogOf } from '../debugLog';
import { replayGame } from '../replayGame';
import { stateAt } from '../timeline';
import { totalOf } from '../score';
import fixed from './fixedGames.json';

const data = buildIndexes([basePack, francePack]);

it.each(['day', 'long', 'wild'])('opens a %s short link and full log at the same position', mode => {
  const game = fixed.games.find(g => g.code.includes('tinicum/' + mode + '/'))!;
  const first = replayGame(game.code, data);
  if (!first.line) throw new Error(first.error);
  const end = stateAt(first.line);
  expect(totalOf(first.board, end)).toBe(Number(game.turns.at(-1)!.split(' ')[7]));
  expect(end.turn + 1).toBe(game.turns.length);
  const code = { ...first.code, seed: first.board.seed };
  const short = shortLogOf(first.board, end, code);
  for (const text of [short, debugLogOf(first.board, end, code)]) {
    const result = replayGame(text, data);
    if (!result.line) throw new Error(result.error);
    expect(stateAt(result.line)).toEqual(end);
    expect(totalOf(result.board, stateAt(result.line))).toBe(totalOf(first.board, end));
  }
  if (mode === 'wild') expect(replayGame(short.replace(/turn \d+/, 'turn 999'), data).error).toMatch(/no longer matches/);
});

it('rejects invalid and oversized move sequences before expanding them', () => {
  for (const moves of ['e0', 'e9999999999', 'e!', 'a', 'a99', 'e/extra/extra']) {
    expect(replayGame('pennypack/long/long-abc/24/' + moves, data).error).toBeTruthy();
  }
});
