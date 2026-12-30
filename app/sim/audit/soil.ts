/** Trial only: compare soil-recovery proxies without changing shipped rules or packs.
 * Run with DEALS=24 COMMIT=$(git rev-parse --short HEAD) npx tsx app/sim/audit/soil.ts.
 */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { longGameIn } from '../../src/lib/decks';
import { play, startGame } from '../../src/lib/game';
import { isOver, isPlant, mostOf } from '../../src/lib/ground';
import { MOST_COVER } from '../../src/lib/numbers';
import { seededRandom } from '../../src/lib/random';
import { LONG_RULES } from '../../src/lib/rules';
import type { Board, Ground, Move } from '../../src/lib/board';
import { choose, end } from './bot';
import { nextSoilStage, SOIL_ROOM, type SoilModel } from './soilModel';

const deals = Number(process.env.DEALS ?? 24);
assert(Number.isInteger(deals) && deals >= 1 && deals <= 24, 'Set DEALS to 1–24');
const turns = 60;
type SoilStage = 0 | 1 | 2;
type Capacity = readonly [number, number, number];
type Condition = { id: string; model: SoilModel; capacity: Capacity; extraWeedCover: number };

const conditions: Condition[] = [
  { id: 'no-soil', model: 'no-soil', capacity: SOIL_ROOM, extraWeedCover: 0 },
  { id: 'timed-standard', model: 'timed', capacity: SOIL_ROOM, extraWeedCover: 1 },
  { id: 'cover-standard', model: 'persistent-cover', capacity: SOIL_ROOM, extraWeedCover: 1 },
  { id: 'cover-no-extra-weeds', model: 'persistent-cover', capacity: SOIL_ROOM, extraWeedCover: 0 },
  { id: 'cover-double-weed-pressure', model: 'persistent-cover', capacity: SOIL_ROOM, extraWeedCover: 2 },
  { id: 'cover-lower-capacity', model: 'persistent-cover', capacity: [2, 6, 12], extraWeedCover: 1 },
  { id: 'cover-moderate-capacity', model: 'persistent-cover', capacity: [3, 7, 12], extraWeedCover: 1 },
  { id: 'cover-lower-capacity-double-weed', model: 'persistent-cover', capacity: [2, 6, 12], extraWeedCover: 2 },
];
const noSoil = conditions.find(condition => condition.id === 'no-soil')!;
assert(noSoil);

const { decks, species, symbiosis } = buildIndexes([basePack]);
const meadow = decks.find(d => d.id === 'meadow')!;
const field = decks.find(d => d.id === 'worn_field')!;
assert(meadow && field);
assert(field.starts?.some(s => s.id === 'fallow'));

function setRoom(board: Board, naturalBoard: Board, ground: Ground, stage: SoilStage, capacity: Capacity) {
  if (!board.room) return;
  for (const id of board.speciesById.keys()) {
    board.room[id] = Math.min(mostOf(naturalBoard, ground, id), capacity[stage]);
  }
}

function run(board: Board, condition: Condition) {
  const { model } = condition;
  const naturalBoard: Board = { ...board, room: undefined };
  const gameBoard: Board = { ...board, room: model === 'no-soil' ? undefined : {} };
  const weeds = new Set(board.invaders.filter(i => !i.pest).map(i => i.species.id));
  let stage: SoilStage = model === 'no-soil' ? 2 : 0;
  const residence = new Map<string, number>();
  const startGround: Ground = {
    water: board.startWater, woody: board.startWoody, goesOn: undefined, light: board.startLight,
    store: undefined, long: undefined,
  };
  setRoom(gameBoard, naturalBoard, startGround, stage, condition.capacity);
  let state = startGame(gameBoard);
  const random = seededRandom(`${board.setting.id}/${board.seed}/care`);
  const moves: Move[] = [];
  const completed: number[] = [];
  let soilTurn: number | null = null;
  let aliveTurn: number | null = null;
  let maxWeedCover = Object.values(state.cover).reduce((sum, n) => sum + n, 0);

  const syncRoom = () => setRoom(gameBoard, naturalBoard, state, stage, condition.capacity);
  const step = (move: Move) => {
    syncRoom();
    const before = state;
    const next = play(gameBoard, state, move);
    assert(next !== state, `${board.seed}: illegal ${move.type} at turn ${state.turn}`);
    if (move.type === 'end' && model !== 'no-soil' && stage === 0 && condition.extraWeedCover > 0) {
      const cover = { ...next.cover };
      for (const invader of board.invaders) {
        if (!invader.pest && before.cover[invader.species.id] > 0 && cover[invader.species.id] > 0) {
          cover[invader.species.id] = Math.min(MOST_COVER, cover[invader.species.id] + condition.extraWeedCover);
        }
      }
      next.cover = cover;
    }
    moves.push(move);
    state = next;
    if (move.type === 'end') {
      const present = new Set(state.patch.filter(id => {
        const species = board.speciesById.get(id)!;
        return isPlant(species) && !weeds.has(id);
      }));
      for (const id of residence.keys()) if (!present.has(id)) residence.delete(id);
      for (const id of present) residence.set(id, (residence.get(id) ?? 0) + 1);
      const tenured = [...residence.values()].filter(age => age >= 4).length;
      const next = nextSoilStage(model, stage, state.turn, tenured);
      if (next !== stage && soilTurn === null) soilTurn = state.turn;
      stage = next;
      if (model !== 'no-soil' && stage === 2 && aliveTurn === null) aliveTurn = state.turn;
      maxWeedCover = Math.max(maxWeedCover, Object.values(state.cover).reduce((sum, n) => sum + n, 0));
      syncRoom();
    }
  };

  while (state.turn < turns) {
    const movesThisTurn = moves.length;
    for (;;) {
      const move = choose(gameBoard, state, 'care', random);
      if (move.type === 'end') break;
      assert(moves.length - movesThisTurn < 100, `${board.seed}: policy loop`);
      step(move);
    }
    step(end);
    if (state.long && isOver(state)) {
      completed.push(state.turn);
      step({ type: 'goOn' });
    }
  }
  return {
    seed: board.seed,
    completed,
    finished: completed.length >= 4,
    turn4: completed[3] ?? null,
    species: state.patch.length,
    plants: state.patch.filter(id => isPlant(board.speciesById.get(id)!)).length,
    losses: state.lost.length,
    effort: state.effort,
    weedCover: Object.values(state.cover).reduce((sum, n) => sum + n, 0),
    maxWeedCover,
    soilStage: model === 'no-soil' ? null : stage,
    soilTurn,
    aliveTurn,
    moves: moves.length,
  };
}

const started = Date.now();
const conditionIds = conditions.map(condition => condition.id);
const results: Record<string, ReturnType<typeof run>[]> = Object.fromEntries(
  [...conditionIds, 'meadow'].map(key => [key, []]),
);
for (let n = 1; n <= deals; n++) {
  const fieldSeed = `long-w${n}~fallow`;
  const meadowSeed = `long-w${n}`;
  const fieldBoard = longGameIn(field, species, symbiosis, fieldSeed, LONG_RULES);
  const meadowBoard = longGameIn(meadow, species, symbiosis, meadowSeed, LONG_RULES);
  assert(fieldBoard && meadowBoard, `Could not deal pair ${n}`);
  for (const condition of conditions) results[condition.id].push(run(fieldBoard, condition));
  results.meadow.push(run(meadowBoard, noSoil));
}

for (const key of [...conditionIds, 'meadow']) {
  assert.equal(results[key].length, deals, `${key}: missing deal`);
  assert.equal(new Set(results[key].map(r => r.seed)).size, deals, `${key}: duplicate deal`);
}

const median = (values: number[]) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) / 2)];
};
const summarize = (games: ReturnType<typeof run>[]) => ({
  finished: games.filter(g => g.finished).length,
  chapter4Median: median(games.flatMap(g => g.turn4 === null ? [] : [g.turn4])),
  chapter4Range: (() => {
    const turns = games.flatMap(g => g.turn4 === null ? [] : [g.turn4]);
    return turns.length ? [Math.min(...turns), Math.max(...turns)] : null;
  })(),
  chapters: games.reduce((sum, g) => sum + g.completed.length, 0),
  meanSpecies: Number((games.reduce((sum, g) => sum + g.species, 0) / games.length).toFixed(1)),
  meanLosses: Number((games.reduce((sum, g) => sum + g.losses, 0) / games.length).toFixed(1)),
  meanEffort: Number((games.reduce((sum, g) => sum + g.effort, 0) / games.length).toFixed(1)),
  meanMaxWeedCover: Number((games.reduce((sum, g) => sum + g.maxWeedCover, 0) / games.length).toFixed(1)),
  maxLosses: games.map(g => ({ seed: g.seed, losses: g.losses })).sort((a, b) => b.losses - a.losses)[0],
  reachedAlive: games.filter(g => g.soilStage === 2).length,
  soilTurnMedian: median(games.flatMap(g => g.soilTurn === null ? [] : [g.soilTurn])),
  aliveTurnMedian: median(games.flatMap(g => g.aliveTurn === null ? [] : [g.aliveTurn])),
});
const comparisons = Object.fromEntries(conditionIds.filter(id => id !== 'no-soil').map(id => {
  const baseline = results['no-soil'];
  const treatment = results[id];
  const bySeed = new Map(treatment.map(g => [g.seed, g]));
  assert.equal(bySeed.size, baseline.length);
  const pairs = baseline.map(g => {
    const after = bySeed.get(g.seed)!;
    return { seed: g.seed, baseline: g, model: after };
  });
  return [id, {
    pairedDeals: pairs.length,
    finishChanged: pairs.filter(p => p.baseline.finished !== p.model.finished).length,
    modelOnlyFinishes: pairs.filter(p => p.model.finished && !p.baseline.finished).map(p => p.seed),
    baselineOnlyFinishes: pairs.filter(p => p.baseline.finished && !p.model.finished).map(p => p.seed),
    chapterChanges: {
      regressed: pairs.filter(p => p.model.completed.length < p.baseline.completed.length).length,
      improved: pairs.filter(p => p.model.completed.length > p.baseline.completed.length).length,
    },
    largestChapterRegression: pairs.map(p => ({
      seed: p.seed, delta: p.model.completed.length - p.baseline.completed.length,
    })).sort((a, b) => a.delta - b.delta)[0],
    largestTurn4Delay: pairs.filter(p => p.baseline.turn4 !== null && p.model.turn4 !== null)
      .map(p => ({ seed: p.seed, delta: p.model.turn4! - p.baseline.turn4! }))
      .sort((a, b) => b.delta - a.delta)[0] ?? null,
    largestLossIncrease: pairs.map(p => ({ seed: p.seed, delta: p.model.losses - p.baseline.losses }))
      .sort((a, b) => b.delta - a.delta)[0],
  }];
}));
const standardCover = results['cover-standard'];
const capacityWeedComparisons = Object.fromEntries(conditionIds
  .filter(id => id.startsWith('cover-') && id !== 'cover-standard')
  .map(id => {
    const standardBySeed = new Map(standardCover.map(g => [g.seed, g]));
    const pairs = results[id].map(setting => {
      const standard = standardBySeed.get(setting.seed);
      assert(standard, `${id}: missing standard-cover pair for ${setting.seed}`);
      return { setting, standard };
    });
    const changed = pairs.filter(({ setting, standard }) =>
      ['finished', 'turn4', 'species', 'plants', 'losses', 'effort', 'weedCover', 'maxWeedCover', 'moves']
        .some(key => setting[key as keyof typeof setting] !== standard[key as keyof typeof standard])
      || setting.completed.join() !== standard.completed.join());
    return [id, {
      pairedDeals: pairs.length,
      changedOutcomes: changed.length,
      finishChanged: pairs.filter(p => p.setting.finished !== p.standard.finished).length,
      chaptersMore: pairs.filter(p => p.setting.completed.length > p.standard.completed.length).length,
      chaptersFewer: pairs.filter(p => p.setting.completed.length < p.standard.completed.length).length,
      meanMaxWeedCover: summarize(results[id]).meanMaxWeedCover,
    }];
  }));
const fieldNoSoil = results['no-soil'];
const meadowBySeed = new Map(results.meadow.map(g => [g.seed.replace('~fallow', ''), g]));
const meadowComparison = fieldNoSoil.map(g => ({ field: g, meadow: meadowBySeed.get(g.seed.replace('~fallow', ''))! }));
assert(meadowComparison.every(p => p.meadow));
const meadowComparisons = Object.fromEntries(conditionIds.map(id => {
  const pairs = results[id].map(field => {
    const meadow = meadowBySeed.get(field.seed.replace('~fallow', ''));
    assert(meadow, `${id}: missing Meadow pair for ${field.seed}`);
    return { field, meadow };
  });
  return [id, {
    pairedDeals: pairs.length,
    fieldWinsNotMeadow: pairs.filter(p => p.field.finished && !p.meadow.finished).map(p => p.field.seed),
    meadowWinsNotField: pairs.filter(p => p.meadow.finished && !p.field.finished).map(p => p.field.seed),
    chaptersMoreInField: pairs.filter(p => p.field.completed.length > p.meadow.completed.length).length,
    chaptersMoreInMeadow: pairs.filter(p => p.meadow.completed.length > p.field.completed.length).length,
  }];
}));

console.log(JSON.stringify({
  commit: process.env.COMMIT ?? 'unspecified',
  rules: LONG_RULES,
  packs: ['0-base'],
  mode: 'Long',
  policy: 'care',
  turns,
  deals,
  expectation: 'Compare field-only capacity and weed-pressure settings for a recovery model that finishes chapter four on at least 12/24 deals while remaining harder than Meadow.',
  settings: conditions.map(({ id, model, capacity, extraWeedCover }) => ({
    id, model, capacity, extraWeedCover,
  })),
  modelAssumptions: {
    noSoil: 'Existing fallow worn_field deal and rules, with no soil adjustment.',
    timed: 'Advances at turns 12 and 24; game-turn thresholds are design choices.',
    persistentCover: 'Mending needs 4 native plant kinds each present for 4 turns, and alive needs 7 kinds meeting that same residence threshold.',
    capacity: 'Game-design proxy ceilings, not measured carrying capacities.',
    weedPressure: 'Extra weed cover per End while soil is worn, capped at the engine maximum; it does not change shipped invader data.',
    comparison: 'The field is paired exactly by seed against its no-soil baseline. Meadow shares numbered seeds but has different decks and generated starting boards.',
  },
  summaries: Object.fromEntries([...conditionIds, 'meadow'].map(key => [key, summarize(results[key])])),
  pairedSoilComparisons: comparisons,
  capacityWeedComparisons,
  pairedMeadowComparisons: meadowComparisons,
  meadowPairs: meadowComparison.length,
  meadowWins: meadowComparison.filter(p => p.meadow.finished).length,
  fieldWithoutSoilWins: meadowComparison.filter(p => p.field.finished).length,
  fieldWinsNotMeadow: meadowComparison.filter(p => p.field.finished && !p.meadow.finished).length,
  meadowWinsNotField: meadowComparison.filter(p => p.meadow.finished && !p.field.finished).length,
  meadowChapter4Median: summarize(results.meadow).chapter4Median,
  fieldNoSoilChapter4Median: summarize(results['no-soil']).chapter4Median,
  reproducibleFirstPair: Object.fromEntries([...conditionIds, 'meadow'].map(key => [key, results[key][0]])),
  runtimeMs: Date.now() - started,
}, null, 2));
