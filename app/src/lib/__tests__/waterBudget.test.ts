import { expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, francePack } from '../../test/realData';
import { longGameIn, puzzleIn, wildGameIn } from '../decks';
import { debugLogOf, shortLogOf } from '../debugLog';
import { canDo, forecastWater, play, priceOf, replay, startGame, type Move } from '../game';
import { replayGame } from '../replayGame';
import { initialStore, prepareDam, profiles, skyAt, waterStep, work } from '../waterBudget';

const data = buildIndexes([basePack, francePack]);
const { species, symbiosis } = data;
const deck = (id: string) => data.decks.find(d => d.id === id)!;
const pond = deck('beaver_pond');
const end = { type: 'end' } as const;

it('keeps water out of daily and earlier rules and budgets every new land', () => {
  const seen = new Set<string>();
  for (const d of data.decks) {
    if (d === pond) expect(startGame(puzzleIn(d, species, symbiosis, '2026-12-26')!.board).store).toBeUndefined();
    for (const seed of d.id === 'pennypack' ? ['a', 'b', 'a~flood'] : ['a']) {
      const old = longGameIn(d, species, symbiosis, seed, 22)!;
      const board = longGameIn(d, species, symbiosis, seed, 23)!;
      seen.add(board.setting.id);
      expect(board.deck).toEqual(old.deck);
      expect(startGame(old).store).toBeUndefined();
      const s = startGame(board);
      expect(s.store!.stored).toBe(profiles[board.setting.id].start);
      const f = forecastWater(board, s)!;
      expect(play(board, s, end).store!.stored).toBe(f.next.stored);
      expect(s.store!.stored + f.rain + f.left - f.air - f.out).toBe(f.next.stored);
    }
  }
  expect(seen).toEqual(new Set(Object.keys(profiles)));
});

for (const mode of ['long', 'wild'] as const) {
  const deal = mode === 'long' ? longGameIn : wildGameIn;
  it('sets the announced drought by capacity in ' + mode, () => {
    for (const id of ['meadow', 'backyard_wood', 'elorn']) {
      const board = deal(deck(id), species, symbiosis, 'a', 23)!;
      const p = profiles[board.setting.id];
      const count = (id === 'backyard_wood' ? 4 : 3) - Number(mode === 'wild');
      const drought = board.setbacks!.find(s => s.id === 'drought')!;
      // Use a steady/rainy turn just after the spell to detect an extra imposed dry turn.
      let strikes = board.setbackStrikes;
      while (skyAt(board.seed, strikes - 1 + count, '', 0, count) === 'dry') strikes++;
      const b = { ...board, setbackStrikes: strikes, setbacks: [drought] };
      const start = startGame(b);
      let store = { ...start.store!, stored: p.capacity };
      for (let i = 0; i <= count; i++) {
        const f = forecastWater(b, { ...start, store, turn: strikes - 1 + i,
          long: { ...start.long!, strikes: strikes + (i ? 12 : 0) } })!;
        expect(f.sky === 'dry').toBe(i < count);
        if (i < count) expect(f.next.stored).toBe(p.capacity - i - 1);
        store = f.next;
      }
    }
  });

  it('keeps the pond deal, outlet work, undo and both replay formats in ' + mode, () => {
    const seed = 'long-77777';
    const b = deal(pond, species, symbiosis, seed, 23)!;
    const s = startGame(b);
    expect(priceOf(b, s, { type: 'dam' })).toBeNull();
    const moves: Move[] = [{ type: 'outlet' }, end, { type: 'close' }];
    const opened = replay(b, moves.slice(0, 1))!;
    expect(opened.water).toBe(s.water);
    expect(opened.store!.stored).toBe(4);
    expect(forecastWater(b, opened)!.limit).toBe(2);
    expect(replay(b, [])).toEqual(s);
    const after = replay(b, moves)!;
    expect(after.water).toBe(2);
    expect(after.store!.target).toBeUndefined();
    const code = { place: pond.id, mode, seed, rules: 23, moves };
    for (const log of [shortLogOf(b, after, code), debugLogOf(b, after, code)]) {
      const result = replayGame(log, data);
      expect(result.code).toEqual(code);
      expect(replay(result.board!, result.code!.moves)).toEqual(after);
    }
  });

  it('lets fish arrive without a card while the pond holds in ' + mode, () => {
    const b = deal(pond, species, symbiosis, 'a', 23)!;
    let s = startGame(b);
    const visited = new Set<string>();
    for (let n = 0; n < 20; n++) {
      const repair = { type: s.store!.leak ? 'mend' : 'build' } as const;
      if (canDo(b, s, repair)) s = play(b, s, repair);
      s = play(b, s, end);
      for (const id of s.patch) if (id.startsWith('fish_') && b.comers!.includes(id)) visited.add(id);
      expect([...s.row, ...s.deck].some(id => b.comers!.includes(id))).toBe(false);
    }
    expect(visited.size).toBeGreaterThan(0);
  });
}

it('reserves downstream flow, keeps the tide and fills the hollow only from new input', () => {
  const { creek, marsh, woods } = profiles;
  const dry = { sky: 'dry' };
  expect(waterStep(creek, { ...initialStore(creek), stored: 0 }, dry)).toMatchObject({ left: 1, out: 1, air: 0, next: { stored: 0 } });
  expect(waterStep(marsh, { ...initialStore(marsh), stored: 2 }, dry)).toMatchObject({ left: 2, out: 2, next: { stored: 2 } });
  expect(waterStep(creek, initialStore(creek), { sky: 'wet', flood: true }).spill).toBe(4);
  let s = waterStep(woods, initialStore(woods), { ...dry, dug: true }).next;
  expect(s.hollow).toBe(0);
  s = waterStep(woods, s, { sky: 'wet', dug: true }).next;
  expect(s.hollow).toBe(2);
  s = waterStep(woods, s, { ...dry, dug: true }).next;
  expect(s).toMatchObject({ stored: 2, hollow: 2, empty: 1 });
  expect(waterStep(woods, s, { ...dry, dug: true }).next.hollow).toBe(1);
});

it('offers temporary bank storage in chapter two on a creek, not in woods', () => {
  for (const seed of ['a', 'a~flood']) {
    const b = longGameIn(deck('pennypack'), species, symbiosis, seed, 23)!;
    const s = startGame(b);
    const second = { ...s, effort: 100, long: { ...s.long!, chapter: 2, wentOn: true } };
    expect(priceOf(b, s, { type: 'dam' })).toBeNull();
    expect(canDo(b, second, { type: 'dam' })).toBe(seed === 'a~flood');
    if (seed === 'a~flood') {
      const dam = play(b, second, { type: 'dam' });
      expect(forecastWater(b, dam)!.limit).toBe(4);
      expect(forecastWater(b, { ...dam, turn: dam.long!.damUntil! - 1 })!.limit).toBe(3);
    }
  }
});

it('alternates dry and steady in a dry year and buffers alternate dry turns with builders', () => {
  const p = profiles.beaver_pond;
  for (const builders of [false, true]) {
    let s = initialStore(p);
    for (let t = 0; t < 6; t++) {
      const sky = skyAt('a', t, 'dry_year', t, 4);
      expect(sky).toBe(t % 2 ? 'steady' : 'dry');
      s = waterStep(p, s, { sky, builders }).next;
    }
    expect(s.stored).toBe(builders ? 3 : 1);
  }
  let s = initialStore(p);
  for (let i = 0; i < 6; i++) s = waterStep(p, s, { sky: 'dry', builders: true }).next;
  expect(s.stored).toBe(1);
  const damaged = prepareDam(s, 1, true, false);
  expect(work(damaged, 'mend')).toEqual(s);
  expect(prepareDam(damaged, 2, false, true)).toEqual(s);
});

it('warns before a second empty turn harms wet plants even without an announced drought', () => {
  const b = longGameIn(deck('pennypack'), species, symbiosis, 'a', 23)!;
  const s = startGame(b);
  const id = 'plant_common-cattail';
  let turn = 0;
  while ([turn, turn + 1].some(t => skyAt(b.seed, t, '', 0, 3) === 'wet')) turn++;
  const dry = { ...s, turn, herd: 0, long: { ...s.long!, strikes: 999 },
    patch: [...new Set([...s.patch, id])], count: { ...s.count, [id]: 3 },
    store: { ...s.store!, stored: 0 } };
  const warned = play(b, dry, end);
  expect(warned.store!.empty).toBe(1);
  expect(warned.count[id]).toBe(3);
  expect(warned.news.join(' ')).toContain('Soil empty');
  const lost = play(b, warned, end);
  expect(lost.store!.empty).toBe(2);
  expect(lost.patch).not.toContain(id);
  const protectedSoil = { ...warned, long: { ...warned.long!, protected: ['drought' as const] } };
  expect(play(b, protectedSoil, end).patch).toContain(id);
});
