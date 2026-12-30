/** Trial only: compare staged losses before changing the game. Run with DEALS=24 npx tsx app/sim/audit/thicket.ts. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import { wildGameIn } from '../../src/lib/decks';
import { shorten, shortCodeIn } from '../../src/lib/debugLog';
import { play, replay, startGame } from '../../src/lib/game';
import { countOf, isOver, isPlant, nameOf } from '../../src/lib/ground';
import { THICKET, isOpenLife } from '../../src/lib/land';
import { removeFrom } from '../../src/lib/needs';
import { priceOf } from '../../src/lib/prices';
import { seededRandom } from '../../src/lib/random';
import { closesNext } from '../../src/lib/landSteps';
import { THRIVING_AT } from '../../src/lib/numbers';
import { LONG_RULES, WOOD_RULES } from '../../src/lib/rules';
import type { Board, Move } from '../../src/lib/board';
import { choose, end, type Way } from './bot';

const deals = Number(process.env.DEALS ?? 24);
assert(Number.isInteger(deals) && deals >= 1 && deals <= 24, 'Set DEALS to 1–24');
const real = process.env.REAL === '1';
const { species, symbiosis, decks } = buildIndexes([basePack, francePack]);
const meadow = decks.find(d => d.id === 'meadow');
assert(meadow);
const way: Way = { volunteersFrom: 0, hunt: true, cull: 'unhunted', without: ['mow', 'mow_part', 'mow_plan'] };
type Response = 'care' | 'prompt' | 'late' | 'stop';

function run(board: Board, rate: number, response: Response, crowdedAt: number) {
  const random = seededRandom(`meadow/${board.seed}`);
  const moves: Move[] = [];
  let state = startGame(board);
  let entered: number | undefined, firstEntered: number | undefined;
  let mown = false, rescued = false, losses = 0, totalLost = 0, delays = 0;
  let deferred = false;
  let first: { turn: number; names: string[]; before: number; after: number } | undefined;
  let baselineCode: string | undefined;
  const completed: number[] = [];
  const step = (move: Move) => {
    const plants = state.patch.filter(id => {
      const species = board.speciesById.get(id)!;
      return isPlant(species) && isOpenLife(species) && (!species.status || species.status === 'n' || species.status === 'nb')
        && countOf(board, state, id) >= THRIVING_AT;
    }).length;
    const crossing = move.type === 'end' && state.woody === THICKET - 1 && !state.long?.hasMowing
      && closesNext(board, state) === state.turn + 1;
    const delay = crossing && crowdedAt > 0 && plants >= crowdedAt && !deferred;
    const before = delay ? { ...state, long: { ...state.long!, hasMowing: true } } : state;
    let next = play(board, before, move);
    if (real && move.type === 'end') {
      const recent = next.lost.slice(state.lost.length);
      const hit = recent.filter(loss => loss.reason === 'could not stay as the thicket closed in and trees took over the meadow');
      losses += hit.length;
      totalLost += recent.length;
      if (hit.length && !first) first = { turn: next.turn, names: hit.map(loss => nameOf(board, loss.id)), before: state.lost.length, after: next.lost.length };
    }
    if (delay) {
      next = { ...next, long: { ...next.long!, hasMowing: state.long?.hasMowing } };
      deferred = true;
      delays++;
    } else if (crossing || next.woody !== THICKET - 1) deferred = false;
    assert(next !== state, `${board.seed}: illegal ${move.type} on turn ${state.turn}`);
    moves.push(move);
    state = next;
  };
  while (state.turn < 60) {
    if (isOver(state)) {
      completed.push(state.turn);
      step({ type: 'goOn' });
    }
    if ((state.woody ?? 0) >= THICKET && entered === undefined) {
      entered = state.turn;
      firstEntered ??= entered;
      if (rate === 0 && delays === 0 && !baselineCode) {
        baselineCode = shorten(board, { place: 'meadow', mode: 'wild', seed: board.seed, rules: board.rules, moves });
        assert.deepEqual(shortCodeIn(baselineCode, () => board)?.moves, moves);
        assert.deepEqual(replay(board, moves), state);
      }
    }
    let turnsMoves = 0;
    for (;;) {
      const shouldMow = entered !== undefined && (state.woody ?? 0) >= THICKET && (response === 'prompt' || response === 'late')
        && state.turn >= entered + (response === 'late' ? 2 : 0);
      const mowing: Move = { type: 'mow_part' };
      const price = shouldMow ? priceOf(board, state, mowing) : null;
      if (price !== null) {
        if (state.effort < price) break;
        step(mowing);
        mown = true;
        if ((state.woody ?? 0) < THICKET) {
          rescued = true;
          entered = undefined;
        }
        continue;
      }
      const move = choose(board, state, 'care', random, response === 'care' || (response !== 'stop' && rescued) ? undefined : way);
      if (move.type === 'end') break;
      assert(++turnsMoves < 100, 'policy loop');
      step(move);
    }
    if (rate && (state.woody ?? 0) >= THICKET) {
      const candidates = state.patch.filter(id => {
        const species = board.speciesById.get(id)!;
        return isPlant(species) && isOpenLife(species);
      });
      const hit = candidates.slice(0, rate);
      if (hit.length) {
        const before = state.lost.length;
        state = removeFrom(board, state, hit.map(id => ({ id, reason: 'trial: thicket' })));
        state = { ...state, long: { ...state.long!, lastLoss: state.turn + 1 } };
        losses += hit.length;
        totalLost += state.lost.length - before;
        first ??= { turn: state.turn + 1, names: hit.map(id => nameOf(board, id)), before, after: state.lost.length };
      }
    }
    step(end);
    if (entered !== undefined && (state.woody ?? 0) < THICKET) {
      rescued = true;
      entered = undefined;
    }
  }
  if (isOver(state)) completed.push(state.turn);
  return { entered: firstEntered, mown, rescued, delays, losses, totalLost, first, completed, species: state.patch.length, effort: state.effort, baselineCode };
}

const results = [];
for (const rules of real ? [LONG_RULES - 1, LONG_RULES, WOOD_RULES] : [LONG_RULES - 1]) {
  for (let n = 1; n <= deals; n++) {
    const seed = `long-w${n}${meadow.on_map ? `~${meadow.on_map.start}` : ''}`;
    const dealt = wildGameIn(meadow, species, symbiosis, seed, LONG_RULES - 1);
    assert(dealt);
    const board = { ...dealt, rules };
    for (const response of ['care', 'prompt', 'late', 'stop'] as const) {
      for (const crowdedAt of real ? [0] : [0, 6, 10]) {
        for (const rate of real ? [0] : [0, 1, 2]) {
          results.push({ rules, seed, response, crowdedAt, rate, ...run(board, rate, response, crowdedAt) });
        }
      }
    }
  }
}
console.log(JSON.stringify({ commit: process.env.COMMIT ?? 'unspecified', packs: ['0-base', 'france-base'], order: 'open-land plants in patch order', real, deals, turns: 60, results }));
