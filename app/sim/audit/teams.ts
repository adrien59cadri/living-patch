/** Paid team trial only. DEALS=1 npx tsx app/sim/audit/teams.ts for a smoke run. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import type { Move } from '../../src/lib/board';
import { wildGameIn } from '../../src/lib/decks';
import { play, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { nearbyOf } from '../../src/lib/needs';
import { priceOf } from '../../src/lib/prices';
import { seededRandom } from '../../src/lib/random';
import { choose } from './bot';

const deals = Number(process.env.DEALS ?? 24);
assert(Number.isInteger(deals) && deals > 0);
const data = buildIndexes([basePack, francePack]);
const places = ['pennypack', 'tinicum', 'beaver_pond', 'meadow', 'backyard_wood', 'upper_pennypack', 'elorn'];
const limits = { today: 0, one: 1, guards: 2, boxes: 3, mowing: 2 };
type Arm = keyof typeof limits;

function trial(place: string, n: number, arm: Arm) {
  const deck = data.decks.find(d => d.id === place)!;
  const board = wildGameIn(deck, data.species, data.symbiosis, `long-w${n}` + (deck.on_map ? `~${deck.on_map.start}` : ''))!;
  const random = seededRandom(`${place}/${n}`);
  let state = startGame(board);
  let level = 0;
  let chapters = 0;
  let guards = 0;
  let boxes = 0;
  let cuts = 0;
  let finish = 0;
  while (state.turn < 60) {
    const chapter = state.long?.chapter ?? 1;
    if (state.volunteers && !level) level = 1;
    const price = level === 1 ? 9 : 12;
    if (level && chapter < 4 && level < limits[arm] && level < chapter && state.effort >= price) {
      state = { ...state, effort: state.effort - price };
      level++;
    }
    // Training pays for one legal work visit per four turns. No extra income.
    if (chapter < 4 && level >= 2 && state.turn % 4 === 0) {
      const jobs: Move[] = arm === 'mowing' ? [{ type: 'mow_part' }] : [
        ...(level === 3 ? [...state.patch, ...state.row, ...nearbyOf(board, state)].map(id => ({ type: 'box' as const, id })) : []),
        ...state.patch.map(id => ({ type: 'fence' as const, id })),
      ];
      const job = jobs.find(m => priceOf(board, state, m) !== null);
      if (job) {
        const cost = priceOf(board, state, job)!;
        const funded = { ...state, effort: state.effort + cost };
        state = play(board, funded, job);
        assert(state !== funded && state.effort === funded.effort - cost);
        if (job.type === 'box') boxes++;
        else if (job.type === 'mow_part') cuts++;
        else guards++;
      }
    }
    for (let i = 0; ; i++) {
      assert(i < 100);
      const move = choose(board, state, 'care', random, {
        volunteersFrom: 0, hunt: true, cull: 'unhunted',
        without: [
          ...(arm !== 'today' && state.volunteers ? ['volunteer' as const] : []),
          ...(arm === 'mowing' && chapter >= 2 ? ['mow_plan' as const] : []),
        ],
      });
      state = play(board, state, move);
      if (move.type === 'end') break;
    }
    if (isOver(state)) {
      if (++chapters === 4) finish = state.turn;
      state = play(board, state, { type: 'goOn' });
    }
  }
  return { seed: board.seed, finish, losses: state.lost.length, spare: state.effort, guards, boxes, cuts, level };
}

for (const place of places) {
  const arms: Arm[] = ['today', 'one', 'guards', 'boxes'];
  if (place === 'meadow') arms.push('mowing');
  const runs = arms.map(arm => Array.from({ length: deals }, (_, i) => trial(place, i + 1, arm)));
  runs.forEach((games, index) => {
    const previous = runs[arms[index] === 'mowing' ? 1 : Math.max(0, index - 1)];
    const sum = (key: 'losses' | 'guards' | 'boxes' | 'cuts' | 'spare') => games.reduce((s, g) => s + g[key], 0);
    const delta = games.map((g, i) => {
      assert.equal(g.seed, previous[i].seed);
      return g.losses - previous[i].losses;
    });
    console.log(JSON.stringify({ place, arm: arms[index], wins: games.filter(g => g.finish).length,
      losses: sum('losses'), spare: sum('spare'), guards: sum('guards'), boxes: sum('boxes'), cuts: sum('cuts'),
      trained: index > 0 ? games.filter(g => g.level === limits[arms[index]]).length : null, fewer: delta.filter(n => n < 0).length,
      more: delta.filter(n => n > 0).length, worst: Math.max(...delta), first: games[0] }));
  });
}
