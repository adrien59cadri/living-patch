/** npx tsx app/sim/audit/dryCreek.ts; DEALS=1 is a smoke test. No game rules are changed. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import type { Board, GameState, Move } from '../../src/lib/board';
import { wildGameIn } from '../../src/lib/decks';
import { play, startGame } from '../../src/lib/game';
import { countOf, damBuilders, hasGround, isOver, mostOf } from '../../src/lib/ground';
import { setWater } from '../../src/lib/landSteps';
import { BEAVERS_DAM, MOW_PART_COST, ROOM, THRIVING_AT } from '../../src/lib/numbers';
import { canDo } from '../../src/lib/prices';
import { MARSH, POND } from '../../src/lib/water';

const TREES = ['plant_black-willow', 'plant_silver-maple', 'plant_river-birch'];
const BEAVER = 'mammal_beaver';
const WEED = 'plant_multiflora-rose';
const REPLACED_WEED = 'plant_common-reed';
const TURNS = 80;
const deals = Number(process.env.DEALS ?? 48);
assert(Number.isInteger(deals) && deals > 0);
const { decks, species, symbiosis } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'beaver_pond')!;
type Way = 'mow and plant' | 'mow only' | 'plant only' | 'no fence or hunt';
const ways: Way[] = ['mow and plant', 'mow only', 'plant only', 'no fence or hunt'];
type Slot = { progress: number; until: number; tree?: string };

function boardFor(seed: string): Board {
  const b = wildGameIn(deck, species, symbiosis, `${seed}~broken_dam`)!;
  assert(TREES.every(id => b.speciesById.has(id)) && b.needs.has(BEAVER));
  const reed = b.invaders.find(i => i.species.id === REPLACED_WEED);
  const rose = b.speciesById.get(WEED);
  assert(reed && rose);
  return {
    ...b, herd: 3, deerBreedAt: 2, startWater: 0, startCover: { [WEED]: 1 },
    room: { ...b.room, 'plant_black-willow': ROOM },
    start: b.start.filter(id => !TREES.includes(id) && id !== BEAVER),
    deck: [...TREES, ...b.deck.filter(id => !TREES.includes(id) && id !== BEAVER)],
    invaders: [
      ...b.invaders.filter(i => i.species.id !== REPLACED_WEED && i.species.id !== WEED),
      { species: rose, targets: reed.targets, arrives: reed.arrives },
    ].map(i => ({ ...i, every: 9 })),
  };
}

function run(board: Board, way: Way, mowings: number, closeAfter: number) {
  const slots: Slot[] = Array.from({ length: 3 }, () => ({ progress: 0, until: 0 }));
  // The proposed water and thirds do not exist in the engine. Keep its other rules, but model these here.
  let state: GameState = { ...startGame(board), store: undefined };
  let quiet = 0, eligibleQuiet = 0, waterClock = 0, oneHunt = false, firstTrees = 0, firstBeavers = 0, won = 0;
  let maxWater = 0, maxWaterLife = 0, maxQuiet = 0, maxEligibleQuiet = 0;
  let eligible = false;
  let mowed = 0, planted = 0, fenced = 0, crews = 0;
  const waterKinds = new Set([...board.start, ...board.deck, ...(board.comers ?? [])].filter(id =>
    !hasGround(board, { water: 0 }, id)));
  const act = (move: Move) => {
    assert(canDo(board, state, move), JSON.stringify({ seed: board.seed, way, turn: state.turn, move }));
    const next = play(board, state, move);
    assert.notEqual(next, state);
    state = next;
  };
  for (let turn = 0; turn < TURNS && !won; turn++) {
    let swapped = false;
    for (let actions = 0; actions < 30; actions++) {
      if (!state.volunteers) {
        const move: Move = { type: 'volunteer' };
        if (canDo(board, state, move)) { act(move); continue; }
        break;
      }
      if (!state.long?.hasCrew && canDo(board, state, { type: 'crew' })) {
        act({ type: 'crew' }); crews++; continue;
      }
      const weed = Object.keys(state.cover).find(id => canDo(board, state, { type: 'pull', id }));
      if (weed) { act({ type: 'pull', id: weed }); continue; }
      if ((state.long?.chapter ?? 1) > 1 && !state.long?.hasCrew) break;
      if (way !== 'no fence or hunt' && !oneHunt && state.herd >= 5 && canDo(board, state, { type: 'cull' })) {
        act({ type: 'cull' }); oneHunt = true; continue;
      }
      const unfenced = way === 'no fence or hunt' ? undefined : slots.find(s => s.tree && canDo(board, state, { type: 'fence', id: s.tree }));
      if (unfenced?.tree) { act({ type: 'fence', id: unfenced.tree }); fenced++; continue; }
      const open = slots.find(s => s.progress === 4 && !s.tree);
      const tree = way !== 'mow only' && open && state.row.find(id => TREES.includes(id) && canDo(board, state, { type: 'add', id }));
      if (tree && open) { act({ type: 'add', id: tree }); open.tree = tree; planted++; continue; }
      if (way !== 'plant only' && state.effort >= MOW_PART_COST && slots.some(s => !s.tree && s.progress < 4)) {
        let amount = 12 / mowings;
        for (const slot of slots.filter(s => !s.tree && s.progress < 4)) {
          const part = Math.min(amount, 4 - slot.progress);
          slot.progress += part; slot.until = state.turn + closeAfter; amount -= part;
          if (!amount) break;
        }
        state = { ...state, effort: state.effort - MOW_PART_COST };
        mowed++;
        continue;
      }
      const other = way !== 'mow only' && state.row.find(id => !TREES.includes(id) && canDo(board, state, { type: 'add', id }));
      if (other) { act({ type: 'add', id: other }); continue; }
      if (way !== 'mow only' && open && !swapped && TREES.some(id => !state.patch.includes(id)) && canDo(board, state, { type: 'swap' })) {
        act({ type: 'swap' }); swapped = true; continue;
      }
      break;
    }
    const thriving = TREES.filter(id => state.patch.includes(id) && countOf(board, state, id) >= THRIVING_AT).length;
    if (thriving === 3 && !firstTrees) firstTrees = state.turn + 1;
    // Let the existing arrival and food rules bring the beaver once the proposed tree goal is met.
    if (thriving === 3 && !state.patch.includes(BEAVER)) {
      state = { ...state, deck: [BEAVER, ...state.deck.filter(id => id !== BEAVER)] };
    } else if (thriving < 3 && !state.patch.includes(BEAVER)) {
      state = { ...state, deck: state.deck.filter(id => id !== BEAVER) };
    }
    const before = state;
    act({ type: 'end' });
    if (isOver(state)) state = { ...state, long: { ...state.long!, isDone: false } };
    for (const slot of slots) {
      if (slot.tree && !state.patch.includes(slot.tree)) { delete slot.tree; slot.until = state.turn + closeAfter; }
      if (!slot.tree && slot.until <= state.turn) slot.progress = 0;
    }
    if ((state.long?.chapter === 1 && slots.every(slot => slot.progress === 4))
      || (state.long?.chapter === 2 && firstTrees)) {
      state = { ...state, long: { ...state.long, isDone: true } };
      act({ type: 'goOn' });
    }
    const builders = damBuilders(board, state);
    if (builders >= BEAVERS_DAM && !firstBeavers) firstBeavers = state.turn;
    waterClock++;
    if (waterClock === 3) {
      const water = Math.max(0, Math.min(POND, state.water! + (builders >= BEAVERS_DAM ? 1 : -1)));
      if (water !== state.water) state = setWater(board, state, water);
      waterClock = 0;
    }
    const spread = Object.entries(state.cover).some(([id, n]) => n > (before.cover[id] ?? 0));
    quiet = state.lost.length === before.lost.length && !spread ? quiet + 1 : 0;
    const waterLife = state.patch.filter(id => waterKinds.has(id)).length;
    maxWater = Math.max(maxWater, state.water!);
    maxWaterLife = Math.max(maxWaterLife, waterLife);
    maxQuiet = Math.max(maxQuiet, quiet);
    if (builders >= BEAVERS_DAM && state.water! >= MARSH && waterLife >= 4) {
      eligible = true;
      eligibleQuiet = state.lost.length === before.lost.length && !spread ? eligibleQuiet + 1 : 0;
      maxEligibleQuiet = Math.max(maxEligibleQuiet, eligibleQuiet);
    } else eligibleQuiet = 0;
    if (firstTrees && builders >= BEAVERS_DAM && state.water! >= MARSH &&
      waterLife >= 4 && eligibleQuiet >= 5) won = state.turn;
  }
  return { won, firstTrees, firstBeavers, chapter: state.long?.chapter, maxWater, maxWaterLife, maxQuiet, maxEligibleQuiet, eligible, mowed, planted, fenced, crews, loss: state.lost.length, herd: state.herd };
}

const rows = [];
for (const mowings of [2, 3, 4]) for (const closeAfter of [3, 4, 5, 6]) {
  const result = ways.map(way => ({
    way, games: Array.from({ length: deals }, (_, i) => run(boardFor(`long-dry${i + 1}`), way, mowings, closeAfter)),
  }));
  for (const { way, games } of result) {
    const won = games.filter(g => g.won);
    const mean = (key: 'mowed' | 'planted' | 'fenced' | 'crews' | 'loss' | 'herd') =>
      Number((games.reduce((sum, game) => sum + game[key], 0) / deals).toFixed(1));
    rows.push({ mowings, closeAfter, way, won: won.length, trees: games.filter(g => g.firstTrees).length,
      beavers: games.filter(g => g.firstBeavers).length,
      marsh: games.filter(g => g.maxWater >= MARSH).length,
      waterLife: games.filter(g => g.maxWaterLife >= 4).length,
      quiet: games.filter(g => g.maxQuiet >= 5).length,
      eligible: games.filter(g => g.eligible).length,
      medianTurn: won.length ? won.map(g => g.won).sort((a, b) => a - b)[Math.floor(won.length / 2)] : null,
      mowed: mean('mowed'), planted: mean('planted'), fenced: mean('fenced'), crews: mean('crews'), losses: mean('loss'), herd: mean('herd'),
      example: games[0] });
  }
}
const probe = boardFor('long-dry1');
const treeCapacity = Object.fromEntries(TREES.map(id => [id, mostOf(probe, { water: 0 }, id)]));
assert(treeCapacity['plant_black-willow'] >= THRIVING_AT);
console.log(JSON.stringify({ deals, turns: TURNS, thrivingAt: THRIVING_AT, treeCapacity, roseTargets: probe.invaders.find(i => i.species.id === WEED)!.targets, rows }, null, 2));
