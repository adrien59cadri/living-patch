/** Trial only: compare staged losses before changing the game. Run with DEALS=24 npx tsx app/sim/audit/thicket.ts. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import { wildGameIn } from '../../src/lib/decks';
import { shorten, shortCodeIn } from '../../src/lib/debugLog';
import { play, replay, startGame } from '../../src/lib/game';
import { isOver, nameOf } from '../../src/lib/ground';
import { THICKET, isOpenLife } from '../../src/lib/land';
import { removeFrom } from '../../src/lib/needs';
import { priceOf } from '../../src/lib/prices';
import { seededRandom } from '../../src/lib/random';
import { LONG_RULES, WOOD_RULES } from '../../src/lib/rules';
import type { Board, Move } from '../../src/lib/board';
import { choose, end, type Way } from './bot';

const deals = Number(process.env.DEALS ?? 24);
assert(Number.isInteger(deals) && deals >= 1 && deals <= 24, 'Set DEALS to 1–24');
const animalsFirst = process.env.ANIMALS_FIRST === '1';
const { species, symbiosis, decks } = buildIndexes([basePack, francePack]);
const meadow = decks.find(d => d.id === 'meadow');
assert(meadow);
const way: Way = { volunteersFrom: 0, hunt: true, cull: 'unhunted', without: ['mow', 'mow_part', 'mow_plan'] };
type Response = 'care' | 'prompt' | 'late' | 'stop';

function run(board: Board, rate: number, response: Response) {
  const random = seededRandom(`meadow/${board.seed}`);
  const moves: Move[] = [];
  let state = startGame(board);
  let entered: number | undefined, firstEntered: number | undefined;
  let mown = false, rescued = false, losses = 0, totalLost = 0;
  let first: { turn: number; names: string[]; before: number; after: number } | undefined;
  let baselineCode: string | undefined;
  const completed: number[] = [];
  const step = (move: Move) => {
    const next = play(board, state, move);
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
      if (rate === 0 && !baselineCode) {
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
      const candidates = state.patch.filter(id => isOpenLife(board.speciesById.get(id)!));
      const hit = (animalsFirst
        ? [...candidates.filter(id => board.needs.has(id)), ...candidates.filter(id => !board.needs.has(id))]
        : candidates).slice(0, rate);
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
  return { entered: firstEntered, mown, rescued, losses, totalLost, first, completed, species: state.patch.length, effort: state.effort, baselineCode };
}

const results = [];
for (const rules of [LONG_RULES, WOOD_RULES]) {
  for (let n = 1; n <= deals; n++) {
    const seed = `long-w${n}${meadow.on_map ? `~${meadow.on_map.start}` : ''}`;
    const dealt = wildGameIn(meadow, species, symbiosis, seed, LONG_RULES);
    assert(dealt);
    const board = { ...dealt, rules };
    for (const response of ['care', 'prompt', 'late', 'stop'] as const) {
      for (const rate of [0, 1, 2, 3]) {
        results.push({ rules, seed, response, rate, ...run(board, rate, response) });
      }
    }
  }
}
console.log(JSON.stringify({ commit: process.env.COMMIT ?? 'unspecified', packs: ['0-base', 'france-base'], order: animalsFirst ? 'animals first' : 'patch order', deals, turns: 60, results }));
