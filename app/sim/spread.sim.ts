import { describe, it } from 'vitest';
import { seededRandom } from '../src/lib/random';

/*
 * How fast should plants spread on a small map? One seeding a year, in fall, on 16 tiles.
 * Made-up distances stand for the ways seeds travel. Results are in docs/archive/seasons-plan.md.
 */
const SIDE = 4;
const TILES = SIDE * SIDE;
const ROOM = 3;
const LAND = [0, 0, 1, 1, 0, 1, 1, 2, 0, 1, 2, 2, 1, 1, 2, 0]; // creek and bank, woods, meadow
interface Kind { name: string; reach: number; lands: number[]; chance: number; invasive?: boolean; bank?: boolean }
const far = (a: number, b: number) => Math.max(Math.abs((a % SIDE) - (b % SIDE)), Math.abs(Math.floor(a / SIDE) - Math.floor(b / SIDE)));

interface Setup { kinds: Kind[]; starts: number[][]; years: number; pulls: number; clearAt?: number }
/** Plants per tile and kind, 0 to 3. Seeds only take where there is room. */
function grow({ kinds, starts, years, pulls, clearAt }: Setup, seed: string) {
  const random = seededRandom(seed);
  let map = Array.from({ length: TILES }, (_, t) => kinds.map((_, k) => (starts[k].includes(t) ? 1 : 0)));
  const bank = map.map(tile => tile.map(n => n > 0));
  const cover: number[][] = [];
  for (let year = 1; year <= years; year++) {
    const next = map.map(tile => [...tile]);
    const used = (t: number) => next[t].reduce((a, b) => a + b, 0);
    const jobs = map.flatMap((tile, t) => tile.flatMap((n, k) => (n > 0 ? [{ t, k, at: random() }] : []))).sort((a, b) => a.at - b.at);
    for (const { t, k } of jobs) {
      const kind = kinds[k];
      if (used(t) < ROOM) next[t][k] += 1; // thickens where it stands
      const spots = Array.from({ length: TILES }, (_, i) => i).filter(o => o !== t && far(o, t) <= kind.reach && kind.lands.includes(LAND[o]) && used(o) < ROOM);
      if (spots.length && random() < kind.chance) { const o = spots[Math.floor(random() * spots.length)]; next[o][k] += 1; bank[o][k] = true; }
    }
    // A flood or fire empties a third of the map; seeds in the soil bring plants back
    if (year === clearAt) for (let t = 0; t < TILES; t += 3) next[t] = next[t].map((_, k) => (kinds[k].bank && bank[t][k] ? 1 : 0));
    for (let p = 0; p < pulls; p++) {
      const worst = next.map((tile, t) => ({ t, n: tile.reduce((a, n, k) => a + (kinds[k].invasive ? n : 0), 0) })).sort((a, b) => b.n - a.n)[0];
      if (worst.n) next[worst.t] = next[worst.t].map((n, k) => (kinds[k].invasive ? 0 : n));
    }
    map = next;
    cover.push(kinds.map((_, k) => map.filter(tile => tile[k] > 0).length / TILES));
  }
  return { cover, perTile: map.reduce((a, t) => a + t.filter(n => n > 0).length, 0) / TILES };
}
const RUNS = 300;
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
const pct = (n: number) => `${Math.round(n * 100)}%`;
function show(label: string, setup: Setup) {
  const runs = Array.from({ length: RUNS }, (_, i) => grow(setup, `${i}`));
  const text = setup.kinds.map((k, n) => `${k.name} ${[1, 3, 5, 8].filter(y => y <= setup.years).map(y => pct(mean(runs.map(r => r.cover[y - 1][n])))).join(' > ')}`);
  console.log(`${label}: ${text.join(' | ')} | kinds per tile ${mean(runs.map(r => r.perTile)).toFixed(1)}`);
}
const any = [0, 1, 2];
const near: Kind = { name: 'creeps (roots, ants)', reach: 1, lands: any, chance: 1 };
const wind: Kind = { name: 'wind', reach: 2, lands: any, chance: 1 };
const bird: Kind = { name: 'birds', reach: SIDE, lands: any, chance: 1 };
const tree: Kind = { name: 'tree', reach: 1, lands: any, chance: 0.3 };
const vine: Kind = { name: 'invasive', reach: 2, lands: any, chance: 1, invasive: true };

describe('spread on 16 tiles, share of tiles reached after 1, 3, 5 and 8 years', () => {
  it('one kind alone', () => {
    [near, wind, bird, tree].forEach(k => show('alone', { kinds: [k], starts: [[5]], years: 8, pulls: 0 }));
    show('only on its own land', { kinds: [{ ...wind, lands: [1] }], starts: [[5]], years: 8, pulls: 0 });
  });
  it('against an invasive plant', () => {
    const natives = [near, { ...wind, lands: [1, 2] }, { ...bird, lands: [0, 1] }];
    const starts = [[5], [6], [9]];
    for (const pulls of [0, 1, 2]) show(`${pulls} pulls a year, 3 natives`, { kinds: [...natives, vine], starts: [...starts, [15]], years: 8, pulls });
    show('1 pull a year, 6 natives planted', { kinds: [...natives, vine], starts: [[5, 0], [6, 11], [9, 12], [15]], years: 8, pulls: 1 });
    show('1 pull a year, nothing planted', { kinds: [vine], starts: [[15]], years: 8, pulls: 1 });
    show('0 pulls a year, nothing planted', { kinds: [vine], starts: [[15]], years: 8, pulls: 0 });
  });
  it('a flood in year 4, with and without a seed bank', () => {
    for (const bank of [false, true]) show(bank ? 'seed bank' : 'no seed bank', {
      kinds: [{ ...near, bank }, { ...wind, bank }], starts: [[5], [6]], years: 5, pulls: 0, clearAt: 4 });
  });
});
