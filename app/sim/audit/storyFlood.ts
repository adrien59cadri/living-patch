/** Compare experimental flood proxies on paired first-creek deals; only the baseline is replayable. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import type { Board, GameState, Move } from '../../src/lib/board';
import { campaignBoard } from '../../src/lib/campaign';
import { shortLogOf } from '../../src/lib/debugLog';
import { play, replay, startGame } from '../../src/lib/game';
import { countOf, isOver, mostOf } from '../../src/lib/ground';
import { dealOf, levelMark } from '../../src/lib/level';
import { canDo } from '../../src/lib/prices';
import { seededRandom } from '../../src/lib/random';
import { LONG_RULES } from '../../src/lib/rules';
import { forecastWater, setbackOf } from '../../src/lib/trouble';
import { choose, end } from './bot';

const samples = Number(process.env.SAMPLES ?? 24);
assert(Number.isInteger(samples) && samples > 0);
const data = buildIndexes([basePack]);
const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
const storyData = { species: data.species, symbiosis: data.symbiosis, decks: data.storyDecks };
const models = ['today', 'partial', 'placement'] as const;
type Model = (typeof models)[number];
const started = performance.now();

function run(seed: string, model: Model, policy: 'care' | 'cards') {
  const board = campaignBoard(campaign, 'story_creek', { seed, moves: [], rules: LONG_RULES }, storyData);
  assert(board);
  const random = seededRandom(dealOf(seed));
  const moves: Move[] = [];
  const completed: number[] = [];
  const floods: { turn: number; spill: number; wouldWash: string[]; beforeCounts: Record<string, number>; large: string[]; washedAway: string[] }[] = [];
  let state = startGame(board);
  let unusedEffort = 0;
  const step = (move: Move) => {
    let activeBoard: Board = board;
    const before: GameState = state;
    const { setback, strikes } = setbackOf(board, state);
    const due = move.type === 'end' && setback.id === 'flood' && strikes === state.turn + 1;
    const spill = due ? forecastWater(board, state)?.spill ?? 0 : 0;
    const projected = due ? play(board, state, move) : undefined;
    const risk = projected?.lost.slice(state.lost.length)
      .filter(loss => loss.reason === 'was washed away by the flood').map(loss => loss.id) ?? [];
    const large = new Set(risk.filter(id => countOf(board, state, id) >= Math.ceil(mostOf(board, state, id) / 2)));
    if (risk.length && model !== 'today') {
      const change = (flood: Board['setback']): Board['setback'] => flood.id !== 'flood' ? flood : {
        ...flood,
        hits: species => !!flood.hits?.(species) && (model === 'partial'
          ? !large.has(species.id)
          : seededRandom(`${seed}/exposed/${species.id}`)() < 0.5),
      };
      activeBoard = { ...board, setback: change(board.setback), setbacks: board.setbacks?.map(change) };
    }
    if (move.type === 'end') unusedEffort += state.effort;
    let next = activeBoard === board && projected ? projected : play(activeBoard, before, move);
    assert(next !== before, JSON.stringify({ seed, model, policy, move }));
    if (model === 'partial' && large.size) {
      const count = { ...next.count };
      for (const id of large) if (next.patch.includes(id)) count[id] = Math.ceil(countOf(board, next, id) / 2);
      next = { ...next, count };
    }
    if (due) floods.push({
      turn: next.turn, spill, wouldWash: risk,
      beforeCounts: Object.fromEntries(risk.map(id => [id, countOf(board, state, id)])),
      large: [...large],
      washedAway: next.lost.slice(state.lost.length).filter(loss => loss.reason === 'was washed away by the flood').map(loss => loss.id),
    });
    moves.push(move);
    state = next;
  };
  while (state.turn < 120 && completed.length < 2) {
    for (let n = 0; n < 100; n++) {
      const weed = policy === 'care' && state.long?.hasCrew
        ? Object.keys(state.cover).find(id => canDo(board, state, { type: 'pull', id }))
        : undefined;
      const move: Move = weed ? { type: 'pull', id: weed } : choose(board, state, policy, random, {
        volunteersFrom: 0, hunt: true, cull: 'unhunted',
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
  if (model === 'today') assert.deepEqual(replay(board, moves), state);
  const code = model === 'today' && policy === 'care' ? shortLogOf(board, state, {
    place: 'story_creek', mode: 'wild', seed, rules: LONG_RULES, campaignId: campaign.id, campaignKnownAtStart: [], moves,
  }) : undefined;
  return { seed, model, policy, completed, losses: state.lost.length, unusedEffort, floods, ...(code && { code }) };
}

const runs = Array.from({ length: samples }, (_, i) => {
  const seed = `long-${levelMark('usual')}story${String(i + 1).padStart(3, '0')}~empty_bank`;
  return models.flatMap(model => (['care', 'cards'] as const).map(policy => run(seed, model, policy)));
}).flat();
console.log(JSON.stringify({ rules: LONG_RULES, samples, turns: 120, seconds: (performance.now() - started) / 1000, runs }));
