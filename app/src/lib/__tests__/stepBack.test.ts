import { expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { wildGameIn, longGameIn } from '../decks';
import { canDo, play, priceOf, raisedNext, startGame, type GameState, type Move } from '../game';
import { afterCare, CLEAN_TURNS, PAYMENT, VALLEY } from '../stepBack';
import { trialMark, WEATHER } from '../pondWeather';
import { firstsIn } from '../records';
import { debugLogOf, shortLogOf } from '../debugLog';
import { replayGame } from '../replayGame';
import { stateAt } from '../timeline';
import { choose } from '../../../sim/audit/bot';

const data = buildIndexes([basePack]);
const pond = data.decks.find(d => d.id === 'beaver_pond')!;
const seed = 'long-p3001';
const wild = (mark: string) => wildGameIn(pond, data.species, data.symbiosis, seed + mark)!;
const board = wild(VALLEY);
const pay = { type: 'stepBack' } as const;
const end = { type: 'end' } as const;
const first = startGame(board);
const mature: GameState = { ...first, effort: 100, volunteers: 3, long: { ...first.long!, chapter: 5, hasCrew: true } };

it('isolates new wild pond seeds, including a combined weather trial', () => {
  const flags = { betaWeather: true, betaValley: true };
  expect(trialMark('meadow', true, flags)).toBe('');
  expect(trialMark('beaver_pond', false, flags)).toBe('');
  expect(trialMark('beaver_pond', true, flags)).toBe(VALLEY);
  const both = wildGameIn(pond, data.species, data.symbiosis, seed + WEATHER + VALLEY, 22)!;
  expect(startGame(both).dam).toBeDefined();
  expect(both).toMatchObject({ valleyTrial: true, weatherTrial: true });
  expect(both.deck).toEqual(wild('').deck);
  expect(board.weatherTrial).toBeUndefined();
  expect(priceOf(wild(''), mature, pay)).toBeNull();
  expect(priceOf(longGameIn(pond, data.species, data.symbiosis, seed)!, mature, pay)).toBeNull();
  expect(priceOf(board, first, pay)).toBeNull();
  expect(priceOf(board, { ...mature, volunteers: 0 }, pay)).toBeNull();
});

it('charges once per turn and ends free pulls and recruitment from the first payment', () => {
  let s = mature;
  for (let i = 1; i <= 6; i++) {
    const before = s;
    s = play(board, s, pay);
    expect(s.effort).toBe(before.effort - PAYMENT);
    expect(s.volunteers).toBe(3 - Math.floor(i / 3));
    expect(s.long?.hasCrew).toBe(false);
    expect(play(board, s, pay)).toBe(s);
    expect(canDo(board, s, { type: 'crew' })).toBe(false);
    expect(canDo(board, s, { type: 'volunteer' })).toBe(false);
    s = play(board, s, end);
  }
  expect(canDo(board, s, pay)).toBe(false);
  expect(s.long?.retreat?.clean).toBe(0);
  const progress = { ...s.long!.retreat!, clean: 9 };
  expect(afterCare(progress, s.turn, true).clean).toBe(0);
  expect(afterCare({ ...progress, pulledAt: s.turn }, s.turn, false).clean).toBe(0);
  expect(afterCare(progress, s.turn, false).clean).toBe(CLEAN_TURNS);
});

it('rotates automatic nursery plants but respects an explicit selection', () => {
  const s = { ...mature, count: Object.fromEntries(first.patch.map(id => [id, 1])), long: { ...mature.long!, hasNursery: true } };
  const id = raisedNext(board, s);
  expect(id).toBeTruthy();
  s.long.lastRaised = id;
  expect(raisedNext(board, s)).not.toEqual(id);
  s.long.raises = id;
  expect(raisedNext(board, s)).toBe(id);
});

it('earns one first in a real game and replays both logs including undo', () => {
  const moves: Move[] = [];
  let s = first;
  let previous = s;
  for (let n = 0; n < 500 && !firstsIn(board, s).includes('valley'); n++) {
    const move = s.long?.isDone ? { type: 'goOn' } as const : canDo(board, s, pay) ? pay : choose(board, s, 'care', () => 0);
    previous = s;
    s = play(board, s, move);
    moves.push(move);
  }
  expect(firstsIn(board, previous)).not.toContain('valley');
  expect(firstsIn(board, s)).toContain('valley');
  const code = { place: pond.id, mode: 'wild' as const, seed: board.seed, rules: board.rules, moves };
  for (const log of [shortLogOf(board, s, code), debugLogOf(board, s, code)]) {
    const result = replayGame(log, data);
    expect(result.code).toEqual(code);
    expect(stateAt(result.line!).long?.retreat).toEqual(s.long?.retreat);
    expect(result.line!.states.at(-2)?.long?.retreat).toEqual(previous.long?.retreat);
  }
});
