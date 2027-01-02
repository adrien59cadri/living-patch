/** Reproduce the first story creek's two beats with paired deals and simple players. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { campaignBoard } from '../../src/lib/campaign';
import { goalsNow } from '../../src/lib/chapters';
import { play, replay, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { eatenNext } from '../../src/lib/herd';
import { dealOf, LEVEL_IDS, levelMark } from '../../src/lib/level';
import { canDo } from '../../src/lib/prices';
import { seededRandom } from '../../src/lib/random';
import { LONG_RULES, playable } from '../../src/lib/rules';
import type { Move } from '../../src/lib/board';
import { choose, end } from './bot';

const samples = Number(process.env.SAMPLES ?? 48);
assert(Number.isInteger(samples) && samples > 0);
const rules = Number(process.env.RULES ?? LONG_RULES);
assert(playable(rules), 'Unknown rules');
const level = LEVEL_IDS.find(id => id === (process.env.LEVEL ?? 'usual'));
assert(level, 'Unknown difficulty');
const without = process.env.WITHOUT ?? '';
const excluded = (['volunteer', 'pull', 'crew', 'cull', 'hunt'] as const).find(id => id === without);
assert(!without || excluded, 'Unknown tool');
const careful = process.env.CAREFUL ?? 'basic';
assert(careful === 'basic' || careful === 'attentive', 'Unknown careful policy');
const { species, symbiosis, storyDecks, storyCampaigns } = buildIndexes([basePack]);
const campaign = storyCampaigns.find(c => c.id === 'first_stream')!;
const data = { species, symbiosis, decks: storyDecks };
const cullStart = process.env.CULL_START === '1';
const handStart = Number(process.env.HAND_START ?? 0);
assert([0, 1, 2].includes(handStart));
const runs = [];
const started = performance.now();
for (let i = 1; i <= samples; i++) for (const policy of ['care', 'cards'] as const) {
  const seed = `long-${levelMark(level)}story${String(i).padStart(3, '0')}~empty_bank`;
  const board = campaignBoard(campaign, 'story_creek', { seed, moves: [], rules }, data);
  assert(board);
  const random = seededRandom(dealOf(seed));
  const moves: Move[] = [];
  const completed: number[] = [];
  const actions: Record<string, number> = {};
  const beforeVolunteers: { turn: number; herd: number; eaten: string[] }[] = [];
  let firstVolunteer: number | null = null, unusedEffort = 0;
  let state = startGame(board);
  const step = (move: Move) => {
    if (move.type === 'volunteer' && firstVolunteer === null) firstVolunteer = state.turn;
    if (move.type === 'end') {
      unusedEffort += state.effort;
      if (firstVolunteer === null) beforeVolunteers.push({ turn: state.turn, herd: state.herd, eaten: eatenNext(board, state) });
    }
    const next = play(board, state, move);
    assert(next !== state, JSON.stringify({ seed, policy, move }));
    moves.push(move);
    actions[move.type] = (actions[move.type] ?? 0) + 1;
    state = next;
  };
  if (cullStart && policy === 'care' && excluded !== 'cull') step({ type: 'cull' });
  // Compare the unchanged policy with one or both opening weeds pulled first.
  if (policy === 'care' && excluded !== 'pull') {
    for (const id of Object.keys(state.cover).slice(0, handStart)) {
      const move = { type: 'pull', id } as const;
      if (canDo(board, state, move)) step(move);
    }
  }
  while (state.turn < 120 && completed.length < 2) {
    for (let n = 0; n < 100; n++) {
      const weed = policy === 'care' && careful === 'attentive' && excluded !== 'pull' && state.long?.hasCrew
        ? Object.keys(state.cover).find(id => canDo(board, state, { type: 'pull', id }))
        : undefined;
      const move: Move = weed ? { type: 'pull', id: weed } : choose(board, state, policy, random, {
        volunteersFrom: 0, hunt: true, cull: 'unhunted', without: excluded ? [excluded] : [],
      });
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
  runs.push({ seed, policy, ...(process.env.ROUTE === '1' && { moves }), completed, losses: state.lost.length, actions, herd: state.herd, firstVolunteer, beforeVolunteers, unusedEffort,
    blocked: completed.length < 2 ? goalsNow(board, state).filter(g => !g.met).map(g => `${g.text}: ${g.progress}`) : [] });
}
console.log(JSON.stringify({ rules, samples, turns: 120, cullStart, handStart, level, careful, without: excluded ?? null,
  seconds: (performance.now() - started) / 1000, runs }));
