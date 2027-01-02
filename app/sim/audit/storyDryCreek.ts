/** npx tsx app/sim/audit/storyDryCreek.ts; DEALS=1 is a smoke test. This is a trial, not game rules. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import type { Board, GameState, Move } from '../../src/lib/board';
import { campaignBoard } from '../../src/lib/campaign';
import { shortLogOf } from '../../src/lib/debugLog';
import { wildGameIn } from '../../src/lib/decks';
import { dryTrees, dryWaterLife, floodDryBank } from '../../src/lib/dryCreek';
import { weedsSpread } from '../../src/lib/invaders';
import { play, replay, startGame } from '../../src/lib/game';
import { countOf, damBuilders, isOver, mostOf } from '../../src/lib/ground';
import { eatenNext } from '../../src/lib/herd';
import { setWater } from '../../src/lib/landSteps';
import { LEVEL_IDS, levelMark } from '../../src/lib/level';
import { BEAVERS_DAM, FENCE_COST, MOW_PART_COST, ROOM, THRIVING_AT } from '../../src/lib/numbers';
import { canDo as gameCanDo, costOf } from '../../src/lib/prices';
import { LONG_RULES, playable } from '../../src/lib/rules';
import { fitAt, MARSH, MEADOW, POND } from '../../src/lib/water';
import { closeSlots, mow, waterLifeCount } from './dryCreekModel';
import type { Slot } from './dryCreekModel';

const TREES = ['plant_black-willow', 'plant_silver-maple', 'plant_river-birch'];
const BEAVER = 'mammal_beaver';
const WEED = 'plant_multiflora-rose';
const TURNS = 80;
const deals = Number(process.env.DEALS ?? 48);
assert(Number.isInteger(deals) && deals > 0);
const policy = process.env.POLICY ?? 'basic';
assert(policy === 'basic' || policy === 'extra' || policy === 'search');
const real = process.env.REAL === '1';
const level = LEVEL_IDS.find(id => id === (process.env.LEVEL ?? 'usual'));
assert(level, 'Unknown difficulty');
const rules = Number(process.env.RULES ?? LONG_RULES);
assert(playable(rules), 'Invalid rules version');
const without = process.env.WITHOUT ?? '';
assert(['', 'volunteer', 'pull', 'crew', 'cull', 'mow_part', 'fence'].includes(without));
assert(real || (!without && level === 'usual' && rules === LONG_RULES), 'Difficulty, rules and tool exclusions require REAL=1');
const canDo = (board: Board, state: GameState, move: Move) => move.type !== without && gameCanDo(board, state, move);
const data = buildIndexes([basePack]);
const { storyDecks, species, symbiosis } = data;
const deck = storyDecks.find(d => d.id === 'story_dry_creek');
const campaign = data.storyCampaigns.find(c => c.id === 'first_stream');
assert(deck?.campaign_tools);
assert(campaign);

function boardFor(seed: string): Board {
  if (real) {
    const b = campaignBoard(campaign!, deck!.id, {
      seed: `${seed}~dry_thicket`, moves: [], rules,
      campaignKnownAtStart: ['volunteer', 'pull', 'crew', 'cull', 'hunt'],
    }, { ...data, decks: storyDecks });
    assert(b?.dryCreek);
    return b;
  }
  const b = wildGameIn(deck!, species, symbiosis, `${seed}~dry_thicket`, 32);
  assert(b && TREES.every(id => b.speciesById.has(id)) && b.needs.has(BEAVER));
  assert(b.startCover?.[WEED] && b.invaders.find(i => i.species.id === WEED)?.targets.length);
  return {
    ...b,
    campaignTools: deck!.campaign_tools,
    campaignKnownAtStart: ['volunteer', 'pull', 'crew', 'cull', 'hunt'],
    room: { ...b.room, 'plant_black-willow': ROOM },
    deck: [...TREES, ...b.deck.filter(id => !TREES.includes(id))],
    chapters: b.chapters!.map(c => ({ ...c, brings: c.brings.filter(id => !TREES.includes(id)) })),
  };
}

type Way = 'careful' | 'plant only';

function runReal(board: Board, way: Way) {
  let state = startGame(board);
  const care = way === 'careful' && without !== 'volunteer';
  const moves: Move[] = [];
  let opened = 0, firstTrees = 0, firstBeavers = 0, maxWater = 0, maxWaterLife = 0, maxQuiet = 0;
  let mowed = 0, planted = 0, fenced = 0;
  let firstVolunteer: number | null = null, unusedEffort = 0;
  const completed: number[] = [];
  const beforeVolunteers: { turn: number; herd: number; eaten: string[] }[] = [];
  const actions: Record<string, number> = {};
  const act = (move: Move) => {
    assert(canDo(board, state, move), JSON.stringify({ seed: board.seed, way, turn: state.turn, move }));
    if (move.type === 'volunteer' && firstVolunteer === null) firstVolunteer = state.turn;
    if (move.type === 'end') {
      unusedEffort += state.effort;
      if (firstVolunteer === null) beforeVolunteers.push({ turn: state.turn, herd: state.herd, eaten: eatenNext(board, state) });
    }
    state = play(board, state, move);
    moves.push(move);
    actions[move.type] = (actions[move.type] ?? 0) + 1;
  };
  while (state.turn < TURNS && !(isOver(state) && state.long?.chapter === 3)) {
    if (isOver(state)) { completed.push(state.turn); act({ type: 'goOn' }); continue; }
    let swapped = false;
    for (let actions = 0; actions < 30; actions++) {
      if (care) {
        if (!state.volunteers) {
          if (canDo(board, state, { type: 'volunteer' })) { act({ type: 'volunteer' }); continue; }
          break;
        }
        const weed = Object.keys(state.cover).find(id => canDo(board, state, { type: 'pull', id }));
        if (weed) { act({ type: 'pull', id: weed }); continue; }
        if (!state.culls && state.herd >= 5 && canDo(board, state, { type: 'cull' })) { act({ type: 'cull' }); continue; }
        const unfenced = state.patch.find(id => canDo(board, state, { type: 'fence', id }));
        if (unfenced) { act({ type: 'fence', id: unfenced }); fenced++; continue; }
        if (policy === 'extra' && state.volunteers < 2 && canDo(board, state, { type: 'volunteer' })) {
          act({ type: 'volunteer' }); continue;
        }
        if (!state.long?.hasCrew && canDo(board, state, { type: 'crew' })) { act({ type: 'crew' }); continue; }
      }
      const open = state.dryCreek!.slots.some(slot => slot && !slot.tree);
      const canPlant = (id: string) => canDo(board, state, { type: 'add', id })
        && (!care || !board.browsed.has(id) || state.fenced.includes(id)
          || state.effort >= costOf(board, state, id).total + FENCE_COST);
      const tree = open && state.row.find(id => TREES.includes(id) && canPlant(id));
      if (tree) { act({ type: 'add', id: tree }); planted++; continue; }
      if (care && !open && canDo(board, state, { type: 'mow_part' })) {
        act({ type: 'mow_part' }); mowed++; continue;
      }
      const wetKinds = dryWaterLife(board, state);
      const needsReplacement = Object.values(state.regrowing).some(r => r.planted < 2);
      const other = state.row.find(id => !TREES.includes(id) && board.speciesById.get(id)?.form !== 'tree'
        && (!care || needsReplacement
          || (state.water! >= MARSH && wetKinds < 4 && dryWaterLife(board, { ...state, patch: [id] }) > 0))
        && canPlant(id));
      if (other) { act({ type: 'add', id: other }); continue; }
      if (care && !swapped && ((open && TREES.some(id => !state.patch.includes(id)))
        || (policy !== 'basic' && state.water! >= MARSH && wetKinds < 4)) && canDo(board, state, { type: 'swap' })) {
        act({ type: 'swap' }); swapped = true; continue;
      }
      break;
    }
    if (state.dryCreek!.slots.every(Boolean) && !opened) opened = state.turn + 1;
    if (dryTrees(board, state) === 3 && !firstTrees) firstTrees = state.turn + 1;
    act({ type: 'end' });
    if (damBuilders(board, state) >= BEAVERS_DAM && !firstBeavers) firstBeavers = state.turn;
    maxWater = Math.max(maxWater, state.water!);
    maxWaterLife = Math.max(maxWaterLife, dryWaterLife(board, state));
    maxQuiet = Math.max(maxQuiet, state.dryCreek!.quiet);
  }
  const won = isOver(state) && state.long?.chapter === 3 ? state.turn : 0;
  if (won) completed.push(state.turn);
  assert.deepEqual(replay(board, moves), state);
  const code = won ? shortLogOf(board, state, {
    place: deck!.id, mode: 'wild', seed: board.seed, rules: board.rules, campaignId: campaign!.id,
    campaignKnownAtStart: board.campaignKnownAtStart, moves,
  }) : undefined;
  return { ...(process.env.ROUTE === '1' && { moves }), won, opened, firstTrees, firstBeavers, maxWater, maxWaterLife, maxQuiet, mowed, planted, fenced,
    loss: state.lost.length, herd: state.herd, endWater: state.water, endBuilders: damBuilders(board, state), endCover: state.cover,
    completed, firstVolunteer, beforeVolunteers, unusedEffort, actions, code };
}

function run(board: Board, way: Way) {
  const slots: Slot[] = Array.from({ length: 3 }, () => ({ progress: 0, until: 0 }));
  const waterLife = (state: GameState) => waterLifeCount(board, { ...state, patch: state.patch.filter(id => !TREES.includes(id)) });
  let state: GameState = { ...startGame(board), store: undefined };
  let quiet = 0, waterClock = 0, hunted = false, firstTrees = 0, firstBeavers = 0, won = 0;
  let opened = 0, mowed = 0, planted = 0, fenced = 0, maxWater = 0, maxWaterLife = 0, maxQuiet = 0;
  const act = (move: Move) => {
    assert(canDo(board, state, move), JSON.stringify({ seed: board.seed, way, turn: state.turn, move }));
    const next = play(board, state, move);
    assert.notEqual(next, state);
    state = next;
  };
  for (let turn = 0; turn < TURNS && !won; turn++) {
    let swapped = false;
    for (let actions = 0; actions < 30; actions++) {
      if (way === 'careful') {
        if (!state.volunteers) {
          if (canDo(board, state, { type: 'volunteer' })) { act({ type: 'volunteer' }); continue; }
          break;
        }
        const weed = Object.keys(state.cover).find(id => canDo(board, state, { type: 'pull', id }));
        if (weed) { act({ type: 'pull', id: weed }); continue; }
        if (!hunted && state.herd >= 5 && canDo(board, state, { type: 'cull' })) {
          act({ type: 'cull' }); hunted = true; continue;
        }
        const unfenced = state.patch.find(id => canDo(board, state, { type: 'fence', id }));
        if (unfenced) { act({ type: 'fence', id: unfenced }); fenced++; continue; }
        if (policy === 'extra' && state.volunteers < 2 && canDo(board, state, { type: 'volunteer' })) {
          act({ type: 'volunteer' }); continue;
        }
        if (!state.long?.hasCrew && canDo(board, state, { type: 'crew' })) {
          act({ type: 'crew' }); continue;
        }
      }
      const open = slots.find(s => s.progress === 4 && !s.tree);
      const canPlant = (id: string) => canDo(board, state, { type: 'add', id })
        && (way !== 'careful' || !board.browsed.has(id) || state.fenced.includes(id)
          || state.effort >= costOf(board, state, id).total + FENCE_COST);
      const tree = open && state.row.find(id => TREES.includes(id) && canPlant(id));
      if (tree && open) { act({ type: 'add', id: tree }); open.tree = tree; planted++; continue; }
      if (way === 'careful' && !open && slots.some(s => !s.tree && s.progress < 4) && state.effort >= MOW_PART_COST) {
        mow(slots, 3, state.turn, 4);
        state = { ...state, effort: state.effort - MOW_PART_COST };
        mowed++;
        continue;
      }
      const wetKinds = waterLife(state);
      const needsReplacement = Object.values(state.regrowing).some(r => r.planted < 2);
      const other = state.row.find(id => !TREES.includes(id) && board.speciesById.get(id)?.form !== 'tree'
        && (way === 'plant only' || needsReplacement
          || (state.water! >= MARSH && wetKinds < 4 && waterLife({ ...state, patch: [id] }) > 0))
        && canPlant(id));
      if (other) { act({ type: 'add', id: other }); continue; }
      if (way === 'careful' && !swapped && ((open && TREES.some(id => !state.patch.includes(id)))
        || (policy === 'extra' && state.water! >= MARSH && wetKinds < 4)) && canDo(board, state, { type: 'swap' })) {
        act({ type: 'swap' }); swapped = true; continue;
      }
      break;
    }
    if (slots.every(slot => slot.progress === 4) && !opened) opened = state.turn + 1;
    const thriving = TREES.filter(id => state.patch.includes(id) && countOf(board, state, id) >= THRIVING_AT).length;
    if (thriving === 3 && !firstTrees) firstTrees = state.turn + 1;
    if (thriving === 3 && !state.patch.includes(BEAVER)) {
      state = { ...state, deck: [BEAVER, ...state.deck.filter(id => id !== BEAVER)] };
    } else if (thriving < 3 && !state.patch.includes(BEAVER)) {
      state = { ...state, deck: state.deck.filter(id => id !== BEAVER) };
    }
    const before = state;
    act({ type: 'end' });
    if (isOver(state)) state = { ...state, long: { ...state.long!, isDone: false } };
    closeSlots(slots, state.patch, state.turn, 4);
    if ((state.long?.chapter === 1 && opened) || (state.long?.chapter === 2 && firstTrees)) {
      state = { ...state, long: { ...state.long, isDone: true } };
      act({ type: 'goOn' });
    }
    const builders = damBuilders(board, state);
    if (builders >= BEAVERS_DAM && !firstBeavers) firstBeavers = state.turn;
    if (++waterClock === 3) {
      const water = Math.max(0, Math.min(POND, state.water! + (builders >= BEAVERS_DAM ? 1 : -1)));
      if (water !== state.water) {
        if (water > state.water!) state = floodDryBank(board, state, water);
        state = setWater(board, state, water);
      }
      waterClock = 0;
    }
    const spread = weedsSpread(board, before, state);
    const wetKinds = waterLife(state);
    maxWater = Math.max(maxWater, state.water!);
    maxWaterLife = Math.max(maxWaterLife, wetKinds);
    quiet = builders >= BEAVERS_DAM && state.water! >= MARSH && wetKinds >= 4
      && state.lost.length === before.lost.length && !spread ? quiet + 1 : 0;
    maxQuiet = Math.max(maxQuiet, quiet);
    if (firstTrees && quiet >= 5) won = state.turn;
  }
  return { won, opened, firstTrees, firstBeavers, maxWater, maxWaterLife, maxQuiet, mowed, planted, fenced, loss: state.lost.length,
    herd: state.herd, endWater: state.water, endBuilders: damBuilders(board, state), endCover: state.cover };
}

const boards = Array.from({ length: deals }, (_, i) => boardFor(`long-${levelMark(level)}dry${i + 1}`));
const waterKindsInDeal = (board: Board) => [...new Set([
  ...board.start, ...board.deck, ...(board.comers ?? []), ...(board.wetLife ?? []), ...(board.pondLife ?? []),
  ...(board.chapters ?? []).flatMap(chapter => chapter.brings),
])].filter(id => !TREES.includes(id) && fitAt(board.speciesById.get(id)!, MEADOW) === 'none').length;
const rows = (['careful', 'plant only'] as const).map(way => {
  const games = boards.map(board => real ? runReal(board, way) : run(board, way));
  const wins = games.filter(g => g.won);
  return {
    way, games: games.length, wins: wins.length, opened: games.filter(g => g.opened).length,
    trees: games.filter(g => g.firstTrees).length, beavers: games.filter(g => g.firstBeavers).length,
    marsh: games.filter(g => g.maxWater >= MARSH).length, waterLife: games.filter(g => g.maxWaterLife >= 4).length,
    medianTurn: wins.length ? wins.map(g => g.won).sort((a, b) => a - b)[Math.floor(wins.length / 2)] : null,
    winningSeeds: games.flatMap((game, i) => game.won ? [boards[i].seed] : []),
    ...(real && process.env.DETAIL === '1' && { runs: games.map((game, i) => ({ seed: boards[i].seed, ...game })) }),
    ...(real && { exampleWin: wins[0] }),
    example: games[0],
  };
});
const probe = boardFor('long-dry1');
console.log(JSON.stringify({
  deck: deck.id, rules: probe.rules, deals, turns: TURNS, policy, real, level, without: without || null,
  mowings: 3, closesAfter: 4, treeCapacity: mostOf(probe, { water: 0 }, TREES[0]),
  ...(real && { dealsWithFewerThanFourWaterKinds: boards.filter(board => waterKindsInDeal(board) < 4).map(board => board.seed) }),
  ...(real && process.env.DETAIL === '1' && { dealsBySeed: boards.map(board => ({
    seed: board.seed, start: board.start, deck: board.deck, brings: board.chapters?.map(chapter => chapter.brings),
    invaders: board.invaders.map(({ species, arrives }) => ({ id: species.id, arrives })),
  })) }),
  assumptions: real ? ['real campaign rules; no simulated moves'] : ['three tree cards made available at the start', 'black willow capacity is a game choice',
    'manual thirds and water in place of unfinished rules', 'a bank tree dies standing on rising to pond',
    'water life includes wet-ground plants and animals except the three bank trees'],
  rows,
}, null, 2));
