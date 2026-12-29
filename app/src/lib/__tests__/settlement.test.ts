import { expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, coastPack } from '../../test/realData';
import { longGameIn, wildGameIn, webIn } from '../decks';
import type { Move } from '../board';
import { play, startGame } from '../game';
import { isOver } from '../ground';
import { canDo, priceOf } from '../prices';
import { scoreOf } from '../score';
import { opensNow, openPlaces } from '../opening';
import { saveLong } from '../gameStorage';
import { copyRegion, inspectRegion } from '../mapCode';
import { debugLogOf, shorten } from '../debugLog';
import { replayGame } from '../replayGame';
import { historyOf } from '../turns';
import { stateAt } from '../timeline';
import { advanceColony, initialSettlement, settlementBonus, tend } from '../settlement';

const data = buildIndexes([basePack, coastPack]);
const { decks, species, symbiosis } = data;
const reef = decks.find(d => d.id === 'oyster_reef')!;
const seed = 'long-p3100';
const id = reef.settlement!.species;

it('supports every card without counting suspended food as another species', () => {
  expect(webIn(reef, species, symbiosis).depth.size).toBe(reef.species.length);
  const board = longGameIn(decks[0], species, symbiosis, seed)!;
  for (const type of ['survey', 'stock', 'shell'] as const) expect(priceOf(board, startGame(board), { type })).toBeNull();
});

it('surveys observe only, and a delivery or collapse ends evidence of independence', () => {
  const s = { ...initialSettlement(), independent: 3, shell: 3, evidence: 1, wild: 2 };
  const surveyed = tend(s, 'survey');
  expect(settlementBonus(surveyed)).toBe(12);
  expect(settlementBonus(tend(surveyed, 'stock'))).toBe(0);
  const empty = advanceColony(surveyed, 1, seed, 1, true);
  expect(empty).toMatchObject({ grown: 0, wild: 0, shell: 3, evidence: 0, independent: 0 });
  expect(advanceColony(surveyed, 6, seed, 2, false).wild).toBe(advanceColony(s, 6, seed, 2, false).wild);
});

it('keeps development progress separate from published openings and starting choices', () => {
  const board = wildGameIn(reef, species, symbiosis, seed)!;
  const start = startGame(board);
  const state = { ...start, long: { ...start.long!, chapter: 5 } };
  expect(opensNow(reef.id, { board, state }, decks)).toEqual([]);
  expect(openPlaces(decks, [], [reef.id])).toEqual(openPlaces(decks, [], []));
  expect(openPlaces(decks, [], ['meadow', reef.id])).not.toContain('pennypack');
});

for (const mode of ['wild', 'long'] as const) {
  const board = (mode === 'wild' ? wildGameIn : longGameIn)(reef, species, symbiosis, seed)!;
  it(mode + ' separates arrivals, replays both codes and records the survey', () => {
    const start = startGame(board);
    expect(canDo(board, start, { type: 'stock' })).toBe(false);
    expect(canDo(board, play(board, start, { type: 'shell' }), { type: 'stock' })).toBe(true);
    const moves: Move[] = [{ type: 'shell' }, { type: 'end' }, { type: 'stock' }, { type: 'survey' }];
    const code = { seed, mode, moves, rules: 24, place: reef.id };
    const state = moves.reduce((s, move) => play(board, s, move), startGame(board));
    expect(state.settlement).toMatchObject({ brought: 3, surveyed: true, evidence: 0 });
    expect(canDo(board, state, { type: 'survey' })).toBe(false);
    const history = historyOf(board, moves);
    expect(history.snapshots.at(-1)?.settlement).toEqual(state.settlement);
    expect(history.beats.some(b => b.why.includes('brought young'))).toBe(true);
    for (const log of [shorten(board, code), debugLogOf(board, state, code)]) {
      const result = replayGame(log, data);
      expect(result.error).toBeUndefined();
      expect(stateAt(result.line!)).toEqual(state);
    }
    if (mode === 'wild') {
      localStorage.clear();
      const save = { seed, moves, rules: 24 };
      saveLong(reef.id + '/wild', save);
      expect(inspectRegion(copyRegion(decks, data), decks, data).save.games[reef.id]).toEqual(save);
    }
  });

  it(mode + ' can finish the chapters, while deliveries or waiting alone cannot', () => {
    for (const policy of ['care', 'boat', 'idle']) {
      let state = startGame(board);
      for (let i = 0; i < 60; i++) {
        if (isOver(state)) state = play(board, state, { type: 'goOn' });
        const jobs: Move[] = policy === 'care' ? [{ type: 'shell' }, { type: 'survey' },
          ...state.row.map(id => ({ type: 'add' as const, id }))] : policy === 'boat' ? [...(!i ? [{ type: 'shell' as const }] : []), { type: 'stock' }] : [];
        for (const move of jobs) if (canDo(board, state, move)) state = play(board, state, move);
        state = play(board, state, { type: 'end' });
        const s = state.settlement!;
        if (i < 10) expect(state.long!.chapter).toBe(1);
        expect(state.count[id] ?? 0).toBe(s.grown + s.wild + s.brought);
        expect(state.patch.filter(v => v === id)).toHaveLength(Number(!!state.count[id]));
        expect(priceOf(board, state, { type: 'crew' })).toBeNull();
      }
      expect(state.long!.chapter).toBe(policy === 'care' ? 5 : 1);
      expect(scoreOf(board, state.patch, state).settlement).toBe(policy === 'care' ? 12 : 0);
      if (policy === 'idle') expect(state.patch).not.toContain(id);
    }
  });
}
