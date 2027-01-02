/** Matched first-map audit. Run from the root with SAMPLES=1 before the full 48. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import type { Move } from '../../src/lib/board';
import { beginStep, campaignBoard, finishStep, isStepDone, newCampaign, stepOf } from '../../src/lib/campaign';
import type { CampaignSave, LongGame } from '../../src/lib/gameStorage';
import { LEVEL_IDS, levelMark, levelOf, type Level } from '../../src/lib/level';
import { LONG_RULES } from '../../src/lib/rules';
import { isOver } from '../../src/lib/ground';
import { stateAt, timelineOf, type Timeline } from '../../src/lib/timeline';
import { meadowPlayer } from './meadowPlayer';
import { pondPlayer } from './pondPlayer';

const samples = Number(process.env.SAMPLES ?? 48);
assert(Number.isInteger(samples) && samples > 0);
const data = buildIndexes([basePack]);
const story = { ...data, decks: data.storyDecks };
const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
const meadow = 'story_meadow', pond = 'story_fishing';
const rules = LONG_RULES;
const started = performance.now();
type Run = { seed: string; moves: Move[]; policy: string };
function creekRuns(level: Level, dry: boolean): Run[] {
  const text = execFileSync('node_modules/.bin/tsx', ['app/sim/audit/' + (dry ? 'storyDryCreek' : 'storyCreek') + '.ts'], {
    env: { ...process.env, RULES: String(rules), LEVEL: level, SAMPLES: String(samples), DEALS: String(samples),
      REAL: '1', DETAIL: '1', ROUTE: '1', CAREFUL: 'attentive', POLICY: 'basic', WITHOUT: '' },
    encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
  });
  const results = JSON.parse(text);
  const runs = dry ? results.rows[0].runs : results.runs.filter((r: Run) => r.policy === 'care');
  assert.equal(runs.length, samples);
  return runs;
}

function report(seed: string, line: Timeline, beats: number) {
  const s = stateAt(line);
  const completed = line.states.filter(isOver).map(x => x.turn);
  const unused = line.moves.reduce((sum, move, i) => sum + (move.type === 'end' ? line.states[i].effort : 0), 0);
  return { seed, completed, win: completed.length === beats, losses: s.lost.length, unused, turn: s.turn,
    tools: [...new Set(line.moves.map(m => m.type))], open: s.fishing && 4 - s.fishing.algae, access: s.fishing?.access };
}

type Result = ReturnType<typeof report>;
function summarize(rows: Result[]) {
  const mean = (key: 'unused' | 'losses') => +(rows.reduce((sum, r) => sum + r[key], 0) / rows.length).toFixed(2);
  const wins = rows.filter(r => r.win);
  const beats = Array.from({ length: Math.max(...rows.map(r => r.completed.length)) }, (_, i) => {
    const hits = rows.flatMap(r => r.completed.slice(i, i + 1)).sort((a, b) => a - b);
    return [hits[Math.floor(hits.length / 2)], hits.length];
  });
  return { wins: wins.length, beats, loss: mean('losses'), unused: mean('unused'),
    slowest: wins.sort((a, b) => b.turn - a.turn)[0]?.seed, last: wins[0]?.turn,
    failed: rows.filter(r => !r.win).map(r => r.seed), tools: Object.fromEntries(
      ['mow_plan', 'runoff_cut', 'skim', 'landing', 'hunt', 'crew'].map(t => [t, rows.filter(r => r.tools.some(id => id === t)).length])) };
}

for (const level of LEVEL_IDS) {
  const creeks = creekRuns(level, false), dry = creekRuns(level, true);
  const groups: Record<string, Result[]> = {};
  const record = (name: string, r: Result) => (groups[name] ??= []).push(r);
  const saves = newCampaign(campaign);
  for (const id of [meadow, pond]) assert.equal(beginStep(campaign, saves, story, level, id), null);
  const routes = { meadow: 0, pond: 0 };
  const pairs: Result[][][] = [], manualPairs: Result[][][] = [];
  const manualRoutes = { meadow: 0, pond: 0 };
  for (let i = 0; i < samples; i++) {
    const newGame = (suffix: string): LongGame => ({ seed: 'long-' + levelMark(level) + suffix, rules, moves: [] });
    const games: Record<string, LongGame> = {
      story_creek: { ...creeks[i], rules }, story_dry_creek: { ...dry[i], rules },
      story_meadow: newGame('w' + (i + 1) + '~lawn'), story_fishing: newGame('pond' + (i + 1) + '~bloom'),
    };
    // Score patches even if the corresponding creek deal prevents reaching them.
    let creekSave: CampaignSave = saves;
    let reached = true;
    for (const id of ['story_creek', 'story_dry_creek']) {
      const g = games[id];
      if (reached) {
        const opened = beginStep(campaign, creekSave, story, level, id)!;
        g.campaignKnownAtStart = opened.games[id].campaignKnownAtStart;
        for (const locked of [meadow, pond]) assert.equal(beginStep(campaign, creekSave, story, level, locked), null);
      }
      const board = campaignBoard(campaign, id, g, story)!;
      const line = timelineOf(board, g.moves)!;
      const result = report(g.seed, line, id === 'story_creek' ? 2 : 3);
      record(id, result);
      if (!result.win) reached = false;
      if (reached) creekSave = { ...creekSave, done: creekSave.done + result.completed.length, games: { ...creekSave.games, [id]: g } };
    }
    const m = games[meadow], p = games[pond];
    const mb = campaignBoard(campaign, meadow, m, story)!;
    const pb = campaignBoard(campaign, pond, p, story)!;
    const manual = meadowPlayer(mb, m.seed, false), paid = meadowPlayer(mb, m.seed, true);
    record('manual', report(m.seed, manual, 2));
    record('paid', report(m.seed, paid, 2));
    for (const support of ['hunt', 'both'] as const) {
      record('manual_' + support, report(m.seed, meadowPlayer(mb, m.seed, false, support), 2));
      record('paid_' + support, report(m.seed, meadowPlayer(mb, m.seed, true, support), 2));
    }
    for (const policy of ['both', 'noSkim', 'buffer', 'source', 'skim', 'noAccess'] as const) {
      const line = pondPlayer(pb, policy);
      record(policy, report(p.seed, line, 2));
    }
    if (!reached) continue;
    for (const auto of [true, false]) {
      const outcomes: Result[][] = [];
      for (const first of [meadow, pond]) {
        let save = creekSave;
        const order: Result[] = [];
        for (const id of [first, first === pond ? meadow : pond]) {
          const opened = beginStep(campaign, save, story, level, id);
          assert(opened);
          assert.equal(levelOf(opened.games[id].seed), level);
          // Substitute only the paired seed. Retain the real route and learned techniques.
          const game = { ...opened.games[id], seed: games[id].seed };
          const board = campaignBoard(campaign, id, game, story)!;
          const baseline = id === pond ? pb : mb;
          assert.deepEqual(board.deck, baseline.deck);
          assert.deepEqual(board.start, baseline.start);
          const line = id === pond ? pondPlayer(board) : meadowPlayer(board, game.seed, auto, auto ? 'none' : 'both');
          order.push(report(game.seed, line, 2));
          save = { ...opened, games: { ...opened.games, [id]: { ...game, moves: [...line.moves] } } };
          for (const state of line.states.filter(isOver)) {
            const step = stepOf(campaign, save)!;
            assert.equal(step.place, id);
            assert(isStepDone(step, state));
            save = finishStep(step, save, board, state);
          }
          if (!order.at(-1)!.win) break;
        }
        if (save.done === campaign.steps.length) (auto ? routes : manualRoutes)[first === pond ? 'pond' : 'meadow']++;
        outcomes.push(order);
      }
      (auto ? pairs : manualPairs).push(outcomes);
    }
  }
  const summary = Object.fromEntries(Object.entries(groups).map(([k, rows]) => [k, summarize(rows)]));
  console.log(JSON.stringify({ level, samples, rules, cullStart: process.env.CULL_START === '1', routes, manualRoutes, reached: pairs.length, summary, groups, pairs, manualPairs,
    elapsed: (performance.now() - started) / 1000 }));
}
