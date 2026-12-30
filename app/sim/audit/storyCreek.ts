/** Reproduce the first story creek's two beats with paired deals and simple players. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { campaignBoard } from '../../src/lib/campaign';
import { goalsNow } from '../../src/lib/chapters';
import { play, replay, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { seededRandom } from '../../src/lib/random';
import { LONG_RULES } from '../../src/lib/rules';
import type { Move } from '../../src/lib/board';
import { choose, end } from './bot';

const samples = Number(process.env.SAMPLES ?? 48);
assert(Number.isInteger(samples) && samples > 0);
const { species, symbiosis, storyDecks, storyCampaigns } = buildIndexes([basePack]);
const campaign = storyCampaigns.find(c => c.id === 'first_stream')!;
const data = { species, symbiosis, decks: storyDecks };
const runs = [];
const started = performance.now();
for (let i = 1; i <= samples; i++) for (const policy of ['care', 'cards'] as const) {
  const seed = `long-story${String(i).padStart(3, '0')}~empty_bank`;
  const board = campaignBoard(campaign, 'story_creek', { seed, moves: [], rules: LONG_RULES }, data);
  assert(board);
  const random = seededRandom(seed);
  const moves: Move[] = [];
  const completed: number[] = [];
  const actions: Record<string, number> = {};
  let state = startGame(board);
  const step = (move: Move) => {
    const next = play(board, state, move);
    assert(next !== state, JSON.stringify({ seed, policy, move }));
    moves.push(move);
    actions[move.type] = (actions[move.type] ?? 0) + 1;
    state = next;
  };
  while (state.turn < 120 && completed.length < 2) {
    for (let n = 0; n < 100; n++) {
      const move = choose(board, state, policy, random);
      if (move.type === 'end') break;
      assert(n < 99, 'policy loop');
      step(move);
    }
    step(end);
    if (isOver(state)) {
      completed.push(state.turn);
      if (completed.length < 2) step({ type: 'goOn' });
    }
  }
  assert.deepEqual(replay(board, moves), state);
  runs.push({ seed, policy, completed, losses: state.lost.length, actions, herd: state.herd,
    blocked: completed.length < 2 ? goalsNow(board, state).filter(g => !g.met).map(g => `${g.text}: ${g.progress}`) : [] });
}
console.log(JSON.stringify({ rules: LONG_RULES, samples, turns: 120, seconds: (performance.now() - started) / 1000, runs }));
