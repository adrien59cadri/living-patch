import { expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { debugLogOf, shortLogOf } from '../debugLog';
import { longGameIn, wildGameIn } from '../decks';
import { LONG_RULES, lossesNext, play, priceOf, replay, startGame } from '../game';
import type { Move } from '../game';
import { WEATHER, limitOf, pondTurn, weather, workOn } from '../pondWeather';
import { replayGame } from '../replayGame';

const data = buildIndexes([basePack]);
const deck = data.decks.find(d => d.id === 'beaver_pond')!;
const seed = 'long-77777';

for (const mode of ['long', 'wild'] as const) it('keeps the deal, undo and both logs in ' + mode, () => {
  const deal = mode === 'long' ? longGameIn : wildGameIn;
  const original = deal(deck, data.species, data.symbiosis, seed)!;
  const b = deal(deck, data.species, data.symbiosis, seed + WEATHER)!;
  expect(b.deck).toEqual(original.deck);
  expect(b.start).toEqual(original.start);
  expect(startGame(original).dam).toBeUndefined();
  const first = startGame(b);
  expect(priceOf(b, first, { type: 'dam' })).toBeNull();
  expect(priceOf(b, first, { type: 'drain' })).toBeNull();
  const moves: Move[] = [{ type: 'mend' }, { type: 'end' }, { type: 'outlet' }, { type: 'end' }, { type: 'close' }];
  const fixed = play(b, first, moves[0]);
  expect(fixed.effort).toBe(first.effort - 1);
  expect(fixed.water).toBe(first.water);
  expect(priceOf(b, fixed, moves[0])).toBeNull();
  expect(replay(b, moves.slice(0, 1))).toEqual(fixed);
  const after = play(b, fixed, moves[1]);
  expect(after.lost.slice(fixed.lost.length)).toEqual(lossesNext(b, fixed));
  expect(after.water).toBe(3);
  expect(play(b, first, moves[1]).water).toBeLessThan(3);
  const state = replay(b, moves)!;
  expect(state.water).toBeLessThanOrEqual(2);
  const code = { place: deck.id, mode, seed: b.seed, rules: LONG_RULES, moves };
  for (const log of [debugLogOf(b, state, code), shortLogOf(b, state, code)]) {
    const result = replayGame(log, data);
    expect(result.code).toEqual(code);
    expect(replay(result.board!, result.code!.moves)).toEqual(state);
  }
});

it('beavers mend and raise every third turn within the outlet limit', () => {
  const low = { height: 2, leak: 1, outlet: false };
  const calm = Array.from({ length: 100 }, (_, i) => String(i)).find(s => !weather(s, 3).wear)!;
  expect(pondTurn(calm, 2, 2, low, true).dam.leak).toBe(0);
  const sound = workOn(low, 'mend')!;
  expect(pondTurn(calm, 2, 2, sound, true).dam.height).toBe(3);
  const open = workOn(sound, 'outlet')!;
  expect(limitOf(pondTurn(calm, 2, 2, open, true).dam)).toBe(2);
  expect(workOn(open, 'build')).toBeNull();
  expect(workOn(sound, 'build')!.height).toBe(3);
});
