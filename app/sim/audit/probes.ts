import assert from 'node:assert/strict';
import catalog from '../../../pack-tools/interactions.json';
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import { puzzleIn, longGameIn, wildGameIn } from '../../src/lib/decks';
import type { Board } from '../../src/lib/board';
import { play, startGame, lostNext } from '../../src/lib/game';
import { isPlant } from '../../src/lib/ground';
import { totalOf } from '../../src/lib/score';

const { species, symbiosis, decks } = buildIndexes([basePack, francePack]);
const sample = puzzleIn(decks[0], species, symbiosis, '2027-03-01')!.board;
const taxa = [...sample.speciesById.values()];
const plant = taxa.find(isPlant)!;
const animal = taxa.find(s => sample.needs.has(s.id) && !s.outbreaks)!;

// Replicate one five-node web, keeping the edge count per species constant.
function web(size: number) {
  const b: Board = {
    seed: 'audit', setting: sample.setting, setback: sample.setback, setbackStrikes: 12, grazer: sample.grazer,
    herd: 0, wish: null, invaders: [], start: [], deck: [], links: [], speciesById: new Map(),
    browsed: new Map(), needs: new Map(), eats: new Map(), hunters: new Map(), room: {},
  };
  for (let i = 0; i < size; i++) {
    const id = String(i);
    b.start.push(id);
    b.room![id] = 6;
    b.speciesById.set(id, { ...(i % 5 < 2 ? plant : animal), id });
    const offsets = [[], [], [2, 1], [3], [2, 1]][i % 5];
    if (!offsets.length) continue;
    const providers = offsets.map(n => String(i - n));
    b.needs.set(id, [{ kind: 'food', phrase: 'eats', providers }]);
    b.eats.set(id, providers);
    for (const to of providers) {
      b.links.push({ from: id, to, words: sample.links[0].words });
      if (b.needs.has(to)) b.hunters.set(to, [...b.hunters.get(to) ?? [], id]);
    }
  }
  const s = startGame(b);
  s.count = Object.fromEntries(b.start.map(id => [id, 6]));
  return { b, s };
}

const { b, s } = web(5);
const end = { type: 'end' } as const;
const forward = play(b, s, end).count;
const reverse = play(b, { ...s, patch: ['0','1','3','2','4'] }, end).count;
assert.notDeepEqual(forward, reverse);
b.browsed.set('0', true);
b.browsed.set('1', false);
for (const herd of [3, 5]) {
  const state = { ...s, herd, count: { ...s.count, '0': 1, '1': 1 } };
  const expected = herd === 3 ? ['1', '2', '4'] : [];
  assert.deepEqual(play(b, state, end).patch, expected);
  assert.deepEqual(lostNext(b, state).sort(), s.patch.filter(id => !expected.includes(id)));
}

function measure(fn: () => number) {
  const expected = fn();
  const times = [];
  for (let i = -10; i < 50; i++) {
    const t = performance.now();
    for (let j = 0; j < 10; j++) assert.equal(fn(), expected);
    if (i >= 0) times.push((performance.now() - t) / 10);
  }
  times.sort((a, b) => a - b);
  return [times[24], times[47]].map(n => +n.toFixed(4));
}
const timings = [50, 100, 200].map(size => {
  const { b, s } = web(size);
  return { size, end: measure(() => play(b, s, end).patch.length),
    forecast: measure(() => lostNext(b, s).length), score: measure(() => totalOf(b, s)) };
});
let pairs = 0, changed = 0;
for (const deck of decks) for (const deal of [longGameIn, wildGameIn]) {
  for (const prefix of ['long-', 'slow-']) for (const mark of ['hard-', 'gentle-']) {
    const lineup = (level: string) => {
      const game = deal(deck, species, symbiosis, prefix + level + 'p3001')!;
      return JSON.stringify([game.setting.id, game.start, game.deck]);
    };
    pairs++;
    if (lineup('') !== lineup(mark)) changed++;
  }
}
const rows = catalog.interactions;
console.log(JSON.stringify({ node: process.version, rows: rows.length, stage: rows.filter(r => r.by).length,
  takes: rows.filter(r => r.takes).length, fulfillment: [...new Set(rows.map(r => r.fulfillment))],
  forward, reverse, pairs, changed, millisecondsP50P95: timings }, null, 2));
