/** Explicitly opt in. Large deterministic samples do not belong in the normal test suite. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import { longGameIn, puzzleIn, wildGameIn } from '../../src/lib/decks';
import { goalsNow } from '../../src/lib/chapters';
import { levelMark, LEVEL_IDS } from '../../src/lib/level';
import { shortCodeIn, shortLogOf } from '../../src/lib/debugLog';
import { lostNext, play, replay, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { TURNS } from '../../src/lib/numbers';
import { canAdd } from '../../src/lib/prices';
import { starsFor } from '../../src/lib/puzzle';
import { seededRandom } from '../../src/lib/random';
import { LONG_RULES } from '../../src/lib/rules';
import { totalOf } from '../../src/lib/score';
import type { Board, Goal, Move } from '../../src/lib/board';
import { choose, end } from './bot';
import type { Policy } from './bot';

const { species, symbiosis, decks } = buildIndexes([basePack, francePack]);
const turns = 60;
const samples = Number(process.env.SAMPLES ?? 6);
assert(Number.isInteger(samples) && samples >= 1 && samples <= 28, 'Set SAMPLES to 1–28');
function run(place: string, b: Board, policy: Policy, goal?: Goal) {
  const mode = b.animalsCome ? 'wild' : b.isLong ? 'long' : 'day';
  const random = seededRandom(place + '/' + b.seed);
  const moves: Move[] = [];
  const completed: number[] = [];
  const actions: Record<string, number> = {};
  let state = startGame(b);
  let noCard = 0, noCardBeforeQuiet = 0;
  let misses = 0, falseAlarms = 0, idle = 0, at45 = 0, biggestLoss = 0;
  let firstMiss: {turn: number; id: string; reason: string} | undefined;
  const step = (move: Move) => {
    const next = play(b, state, move);
    assert(next !== state, JSON.stringify({ place, mode, seed: b.seed, policy, move }));
    moves.push(move);
    actions[move.type] = (actions[move.type] ?? 0) + 1;
    state = next;
  };
  while (state.turn < (goal ? TURNS : turns)) {
    const before = moves.length;
    for (let move = choose(b, state, policy, random); move.type !== 'end'; move = choose(b, state, policy, random)) {
      assert(moves.length - before < 100, 'policy loop');
      step(move);
    }
    if (state.turn >= turns - 10 && moves.length === before) {
      idle++;
      if (!state.row.some(id => canAdd(b, state, id))) {
        noCard++;
        if (completed.length < 3) noCardBeforeQuiet++;
      }
    }
    const predicted = new Set(lostNext(b, state));
    const prior = state.lost.length;
    step(end);
    const actual = state.lost.slice(prior);
    biggestLoss = Math.max(biggestLoss, actual.length);
    for (const loss of actual) if (!predicted.delete(loss.id)) {
      misses++;
      firstMiss ??= { turn: state.turn, id: loss.id, reason: loss.reason };
    }
    falseAlarms += predicted.size;
    assert.equal(new Set(state.patch).size, state.patch.length);
    assert(state.patch.every(id => Number.isInteger(state.count[id]) && state.count[id] > 0));
    if (state.turn === 45) at45 = state.effort;
    if (state.long && isOver(state)) {
      completed.push(state.turn);
      step({ type: 'goOn' });
    }
  }
  assert.deepEqual(replay(b, moves), state);
  const log = shortLogOf(b, state, { place, mode, seed: b.seed, rules: b.rules, moves });
  assert.deepEqual(shortCodeIn(log, () => b)?.moves, moves);
  const score = totalOf(b, state);
  return { place, mode, seed: b.seed, land: b.setting.id, policy, level: b.level ?? 'usual', slow: !!b.isSlow,
    score, species: state.patch.length, losses: state.lost.length, cascaded: state.lost.filter(l => l.after).length,
    biggestLoss, misses, falseAlarms, firstMiss, actions, effort: state.effort,
    ...(goal ? { stars: starsFor(goal, score), wished: state.wished } : { completed, idle, noCard, noCardBeforeQuiet, at45, blocked: goalsNow(b, state).filter(g => !g.met).map(g => g.text), wishes: state.long!.wishes }) };
}

const runs = [];
for (const deck of decks) {
  for (let i = 1; i <= samples; i++) {
    const date = '2027-03-' + String(i).padStart(2, '0');
    const daily = puzzleIn(deck, species, symbiosis, date);
    assert(daily, deck.id + date);
    for (const policy of ['cards', 'randomCare', 'care'] as const) runs.push(run(deck.id, daily.board, policy, daily.goal));
    for (const deal of [longGameIn, wildGameIn]) for (const prefix of ['long-', 'slow-']) for (const level of LEVEL_IDS) {
      const seed = prefix + levelMark(level) + 'p3' + String(i).padStart(3, '0');
      const board = deal(deck, species, symbiosis, seed);
      assert(board, deck.id + seed);
      runs.push(run(deck.id, board, 'care'));
      if (level === 'usual') for (const policy of ['cards', 'noVolunteers', 'noHunt'] as const) {
        runs.push(run(deck.id, board, policy));
      }
    }
  }
}
console.log(JSON.stringify({ rules: LONG_RULES, samples, turns, runs }));
