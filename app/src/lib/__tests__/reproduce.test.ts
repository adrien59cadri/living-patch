import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, coastPack, francePack } from '../../test/realData';
import { report } from '../../../sim/replay';
import { debugLogOf } from '../debugLog';
import { replayGame } from '../replayGame';
import { stateAt } from '../timeline';
import fixed from './fixedGames.json';

const data = buildIndexes([basePack, francePack, coastPack]);
const CHECK = 'Build a Patch long-guide, creek: turn 4, 5 species, -2 points';
const SHORT = 'Short code: pennypack/long/long-guide/24/a0e3';
const FULL = 'Replay code: {"place":"pennypack","mode":"long","seed":"long-guide","rules":24,"moves":["add plant_yellow-trout-lily","end","end","end"]}';

describe('npm run replay', () => {
  it.each([SHORT, FULL])('gives the table of docs/simulation.md for %s', code => {
    const { ok, text } = report(`${CHECK}\n${code}`, data);
    expect(ok).toBe(true);
    expect(text).toContain('The check line matches.');
    expect(text.split('\n').filter(l => /^\| (add|end)/.test(l))).toEqual([
      '| add Yellow Trout Lily | 1 | 4 | 5 | none | 2 |',
      '| end | 2 | 8 | 5 | none | 2 |',
      '| end | 3 | 12 | 5 | Japanese Knotweed 1 | 0 |',
      '| end | 4 | 16 | 5 | Japanese Knotweed 2 | -2 |',
    ]);
  });
  it('says where the check line differs', () => {
    const { ok, text } = report(`${CHECK.replace('5 species', '6 species')}\n${SHORT}`, data);
    expect(ok).toBe(false);
    expect(text).toContain('Then: turn 4, 6 species, -2 points');
    expect(text).toContain('Now:  turn 4, 5 species, -2 points');
  });
  it('names the first move that is not possible, with its price and what was on offer', () => {
    const { ok, text } = report('Short code: pennypack/long/long-guide/24/a0e1vve3', data);
    expect(ok).toBe(false);
    expect(text).toContain('Move 4 is not possible: volunteer, on turn 2.');
    expect(text).toContain('Price: 9. Effort: 2.');
    expect(text).toContain('On offer: Northern Cardinal (5), Flowering Dogwood (2)');
  });
  it('reads a short code up to a card that was not there', () => {
    const { ok, text } = report('Short code: pennypack/long/long-guide/24/a0e1a9e3', data);
    expect(ok).toBe(false);
    expect(text).toContain('Move 3 is not possible: "a9" in the code');
  });
});

it('traces a loss back to what began it, in the tool and in the full details', () => {
  const all = fixed.games.map(g => report(g.code, data).text).join('\n');
  expect(all).toContain('Carpenter Ant left: Inchworm was its last food here. Lost need: food. First: Inchworm left: Sugar Maple was its last food here (turn 14), because Sugar Maple was eaten by deer (turn 14).');
  expect(all).not.toContain('reason unknown');
  const game = fixed.games.find(g => report(g.code, data).text.includes('Carpenter Ant left: Inchworm'))!;
  const { board, line, code } = replayGame(game.code, data);
  expect(debugLogOf(board!, stateAt(line!), code!)).toMatch(/Why each was lost:\n(.*\n)* {2}Turn 14: Carpenter Ant left: Inchworm was its last food here\. Lost need: food\./);
});
