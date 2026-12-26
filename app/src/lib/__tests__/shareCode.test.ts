import { describe, expect, it } from 'vitest';
import { canAdd, dailySeed, isOver, play, replay, startGame } from '../game';
import { RULES_VERSION } from '../gameStorage';
import { PLACES, puzzleIn } from '../places';
import { decodeGame, encodeGame, movesFromSteps, replaySteps } from '../shareCode';
import type { SharedGame, Step } from '../shareCode';
import { buildIndexes } from '../../data';
import type { LoadedPack } from '../../data';
import taxaFile from '../../../../pack-tools/taxa.json';
import baseFile from '../../../../pack-tools/packs/0-base.json';

const { species, symbiosis } = buildIndexes([{ ...baseFile, taxa: taxaFile.taxa } as unknown as LoadedPack]);
const game = (over: Partial<SharedGame> = {}): SharedGame => ({ rules: RULES_VERSION, seed: '2027-03-03', steps: [], feel: undefined, ...over });

describe('share codes', () => {
  it('replay a whole game with undos to the same patch at every step', () => {
    const seed = dailySeed(new Date(2027, 2, 3));
    const { board } = puzzleIn(PLACES[0], species, symbiosis, seed)!;
    const steps: Step[] = [];
    let state = startGame(board);
    while (!isOver(state)) {
      const id = state.row.find(c => canAdd(board, state, c));
      const action = id ? { type: 'add' as const, id } : { type: 'end' as const };
      // Take every third move back once, then do it again
      if (steps.length % 3 === 0) steps.push({ action, wait: 4 }, { action: { type: 'undo' }, wait: 1 });
      steps.push({ action, wait: steps.length });
      state = play(board, state, action);
    }
    const shared = decodeGame(encodeGame(game({ seed, steps, feel: 'fun' })))!;
    expect(shared).toEqual(game({ seed, steps, feel: 'fun' }));
    const states = replaySteps(board, shared)!;
    expect(states).toHaveLength(steps.length + 1);
    expect(states[states.length - 1]).toEqual(state);
    expect(replay(board, movesFromSteps(shared.steps))).toEqual(state);
  });

  it('survive being wrapped over lines by a message', () => {
    const code = encodeGame(game({ steps: [{ action: { type: 'end' }, wait: 3 }] }));
    expect(decodeGame(` ${code.slice(0, 20)}\n${code.slice(20)} `)).toEqual(decodeGame(code));
  });

  it('are refused when broken, and never replayed under other rules or past the start', () => {
    const wrap = (value: unknown) => `lp1.${btoa(JSON.stringify(value))}`;
    for (const bad of ['', 'hello', 'lp1.', 'lp1.!!!', wrap({}), wrap([8, 'x', '3z', '']), wrap([8, 'x', '3a', '']), wrap([8, 'x', '3e:oak', '']), wrap([8, 'x', 'NaNe', ''])]) {
      expect(decodeGame(bad), bad).toBeNull();
    }
    const { board } = puzzleIn(PLACES[0], species, symbiosis, '2027-03-03')!;
    expect(replaySteps(board, game({ rules: RULES_VERSION - 1 }))).toBeNull();
    expect(replaySteps(board, game({ steps: [{ action: { type: 'undo' }, wait: 0 }] }))).toBeNull();
    expect(replaySteps(board, game({ steps: [{ action: { type: 'add', id: 'no-such-species' }, wait: 0 }] }))).toBeNull();
  });
});
