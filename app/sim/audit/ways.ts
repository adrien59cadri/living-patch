/**
 * `npm run audit:ways`: is there one best way to play? The same deals in every place of the map, with volunteers early,
 * later or never, and four answers to the deer. `-- <place>` for one place. DEALS=24 is enough to tell, 2 shows that it runs.
 */
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import { wildGameIn } from '../../src/lib/decks';
import { play, startGame } from '../../src/lib/game';
import { countOf, isOver, isPlant, mostOf } from '../../src/lib/ground';
import { nearbyOf } from '../../src/lib/needs';
import { RAISE_SCARCEST } from '../../src/lib/numbers';
import { priceOf } from '../../src/lib/prices';
import { movesFrom } from '../../src/lib/puzzle';
import { seededRandom } from '../../src/lib/random';
import { bankOf, setbackOf } from '../../src/lib/trouble';
import type { Board, GameState, Move } from '../../src/lib/board';
import { choose, end, type Policy, type Way } from './bot';

const TURNS = 60;
const deals = Number(process.env.DEALS ?? 24);
const inventory = process.env.OFFERS === '1';
const bankTrial = process.env.BANK_TRIAL === '1';
const pondTrial = process.env.POND_TRIAL === '1';
const fenceTrial = process.env.FENCE_TRIAL === '1';
const { species, symbiosis, decks } = buildIndexes([basePack, francePack]);

// Paper project checkpoints, indexed by the End at which work must be active.
const windows: Record<string, number[]> = {
  pennypack: [39, 48], tinicum: [44, 45, 48], beaver_pond: [40, 48, 56],
  meadow: [42, 54], backyard_wood: [40, 44, 48], upper_pennypack: [48, 49, 50],
  pennypack_mouth: [45, 57], worn_field: [54, 55, 56],
};
// Visit interval, duration and construction delay. Keep the uniform comparison reproducible.
const timing: Record<string, [number, number, number]> = {
  pennypack: [3, 6, 7], pennypack_mouth: [3, 6, 7],
  tinicum: [4, 2, 6], beaver_pond: [4, 2, 6],
  meadow: [6, 3, 8], worn_field: [6, 3, 8],
  backyard_wood: [2, 2, 4], upper_pennypack: [2, 2, 4],
};
type Help = 'none' | 'visit' | 'project';
const projects = process.env.PROJECTS === '1';
const usual: Way = { volunteersFrom: 0, hunt: true, cull: 'unhunted' };
const WAYS: Record<string, { way: Way; policy?: Policy; fences?: 'first' | 'room'; help?: Help }> = projects ? {
  control: { way: usual, help: 'none' },
  visit: { way: usual, help: 'visit' },
  project: { way: usual, help: 'project' },
} : fenceTrial ? {
  'generic care': { way: { ...usual, without: ['fence', 'deer_fence', 'pond', 'dam', 'corridor'] } },
  'fence first three browsed plants': { way: { ...usual, without: ['deer_fence', 'pond', 'dam', 'corridor'] }, fences: 'first' },
  'fence three with room to grow': { way: { ...usual, without: ['deer_fence', 'pond', 'dam', 'corridor'] }, fences: 'room' },
} : pondTrial ? {
  'generic care, no pond work': { way: { ...usual, without: ['protect', 'mend', 'build', 'outlet', 'close', 'drain', 'dam', 'pond', 'corridor'] } },
} : bankTrial ? {
  'generic care, no pond': { way: { ...usual, without: ['protect', 'pond', 'dam', 'open', 'ladder', 'corridor'] } },
  'generic care, pond allowed': { way: { ...usual, without: ['protect', 'dam', 'open', 'ladder', 'corridor'] } },
} : {
  'groups early, hunters': { way: usual },
  'groups at turn 20': { way: { ...usual, volunteersFrom: 20 } },
  'no groups': { way: { ...usual, volunteersFrom: Infinity } },
  'cull only': { way: { ...usual, hunt: false } },
  'hunters and cull': { way: { ...usual, cull: 'always' } },
  'deer left alone': { way: { ...usual, hunt: false, cull: 'never' } },
  // What care and choice are worth
  'care, any card': { way: usual, policy: 'randomCare' },
  'any card, no care': { way: usual, policy: 'cards' },
};

function possibleJobs(board: Board, state: GameState): Set<Move['type']> {
  const species = [...new Set([...state.patch, ...state.row, ...nearbyOf(board, state)])];
  const jobs: Move[] = [
    ...board.invaders.map(i => ({ type: 'pull' as const, id: i.species.id })),
    ...state.patch.flatMap(id => [{ type: 'fence' as const, id }, { type: 'seed' as const, id }]),
    ...[RAISE_SCARCEST, ...state.patch].map(id => ({ type: 'raise' as const, id })),
    ...species.map(id => ({ type: 'box' as const, id })),
    ...(board.opens ?? []).flatMap(({ to: id }) => [{ type: 'open' as const, id }, { type: 'ladder' as const, id }]),
    ...(board.roads ?? []).map(({ to: id }) => ({ type: 'corridor' as const, id })),
    { type: 'shell' }, { type: 'stock' }, { type: 'survey' }, { type: 'wish' }, { type: 'swap' },
    ...(['volunteer', 'crew', 'nursery', 'cull', 'wall', 'hunt', 'deer_fence', 'protect',
      'pond', 'mend', 'build', 'outlet', 'close', 'dam', 'drain', 'mow_part', 'mow', 'mow_plan',
      'girdle', 'fell', 'gap_plan', 'share', 'stepBack'] as const).map(type => ({ type })),
  ];
  return new Set(jobs.filter(move => priceOf(board, state, move) !== null).map(move => move.type));
}

function playOut(place: string, n: number, { way, policy = 'care', fences, help }: (typeof WAYS)[string], sampleOffers: boolean) {
  if (bankTrial && place !== 'pennypack' || pondTrial && place !== 'beaver_pond' || fenceTrial && place !== 'upper_pennypack') throw new Error('Choose the place for the requested goal trial');
  const deck = decks.find(d => d.id === place)!;
  const board = wildGameIn(deck, species, symbiosis, `long-w${n}` + (deck.on_map ? `~${deck.on_map.start}` : ''))!;
  const random = seededRandom(`${place}/${n}`);
  let state = startGame(board);
  const chapters: number[] = [];
  const spare: number[] = [];
  const couldBuy: Record<string, number> = {};
  const chosen: Record<string, number> = {};
  const offered = new Set<Move['type']>();
  let lateFloods = 0;
  let bankGoalAt: number | undefined;
  let pondRun = 0;
  let pondGoalAt: number | undefined;
  let pondLateGoalAt: number | undefined;
  const protectedCounts = new Map<string, number>();
  let fenceRun = 0;
  let fenceGoalAt: number | undefined;
  const beaverFood = pondTrial ? new Set((board.needs.get('mammal_beaver') ?? [])
    .filter(need => need.kind === 'food').flatMap(need => need.providers)
    .filter(id => isPlant(board.speciesById.get(id)!))) : new Set<string>();
  if (pondTrial && !beaverFood.size) throw new Error(`No beaver food plants in ${board.seed}`);
  const checks = windows[place];
  const [interval, duration, delay] = help && process.env.UNIFORM !== '1' ? timing[place] : [3, 6, 7];
  let activeFrom = Infinity;
  let activeUntil = 0;
  let paid = 0;
  let hits = 0;
  while (state.turn < TURNS) {
    const finish = state.turn + 1;
    if (help && finish >= 31) {
      const visit = help === 'visit' && finish % interval === 0 && finish > activeUntil
        && checks.some(t => finish <= t && t < finish + duration);
      const price = visit ? 5 : help === 'project' && !paid ? 13 : 0;
      if (price && state.effort >= price) {
        state = { ...state, effort: state.effort - price };
        paid += price;
        activeFrom = finish + (visit ? 0 : delay);
        activeUntil = activeFrom + (visit ? duration - 1 : 23);
      }
      if (checks.includes(finish) && activeFrom <= finish && finish <= activeUntil) hits++;
    }
    const nextMove = (): Move => {
      if (fences) {
        for (const id of state.patch.filter(id => board.browsed.has(id) && !state.fenced.includes(id)
          && (protectedCounts.has(id) || protectedCounts.size < 3)
          && (fences !== 'room' || countOf(board, state, id) < mostOf(board, state, id)))) {
          const move: Move = { type: 'fence', id };
          const price = priceOf(board, state, move);
          if (price !== null) return price <= state.effort ? move : end;
        }
      }
      return choose(board, state, policy, random, way);
    };
    for (let move = nextMove(); move.type !== 'end'; move = nextMove()) {
      if (sampleOffers) for (const job of possibleJobs(board, state)) offered.add(job);
      if (move.type !== 'add') chosen[move.type] = (chosen[move.type] ?? 0) + 1;
      if (fenceTrial && move.type === 'fence') {
        protectedCounts.set(move.id, countOf(board, state, move.id));
        fenceRun = 0;
      }
      state = play(board, state, move);
    }
    if (sampleOffers) for (const job of possibleJobs(board, state)) offered.add(job);
    if (state.turn >= TURNS - 15) {
      spare.push(state.effort);
      for (const type of new Set(movesFrom(board, state).map(m => m.type))) couldBuy[type] = (couldBuy[type] ?? 0) + 1;
    }
    const coming = bankTrial ? setbackOf(board, state) : undefined;
    const isLateFlood = state.turn >= 30 && coming?.setback.id === 'flood' && coming.strikes === state.turn + 1 && !state.isProtected;
    const beforeBank = isLateFlood ? bankOf(board, state.patch) : [];
    if (isLateFlood) lateFloods++;
    state = play(board, state, end);
    if (isLateFlood && beforeBank.filter(id => state.patch.includes(id)).length >= 3) bankGoalAt ??= state.turn;
    if (pondTrial) {
      const foodHere = state.patch.filter(id => beaverFood.has(id)).length;
      pondRun = state.patch.includes('mammal_beaver') && (state.water ?? 0) >= 2 && foodHere >= 2 ? pondRun + 1 : 0;
      if (pondRun >= 3) pondGoalAt ??= state.turn;
      if (pondRun >= 3 && state.turn >= 33) pondLateGoalAt ??= state.turn;
    }
    if (fenceTrial) {
      const improved = [...protectedCounts].filter(([id, count]) => state.patch.includes(id) && state.fenced.includes(id) && countOf(board, state, id) > count).length;
      fenceRun = state.turn > 30 && improved >= 3 ? fenceRun + 1 : 0;
      if (fenceRun >= 3) fenceGoalAt ??= state.turn;
    }
    if (isOver(state)) {
      chapters.push(state.turn);
      state = play(board, state, { type: 'goOn' });
    }
  }
  const fenceStatus = [...protectedCounts].map(([id, count]) => `${id}: ${count} -> ${state.patch.includes(id) ? countOf(board, state, id) : 'gone'}${state.fenced.includes(id) ? ' fenced' : ' unfenced'}`);
  return { paid, complete: help && hits === checks.length, species: state.patch.length, losses: state.lost.length, chapters, spare: spare.reduce((a, b) => a + b, 0) / spare.length, couldBuy, chosen, offered, lateFloods, bankGoalAt, pondGoalAt, pondLateGoalAt, foodKinds: beaverFood.size, fenceGoalAt, fencedKinds: protectedCounts.size, fenceStatus };
}

const sorted = (list: number[]) => [...list].sort((a, b) => a - b);
const at = (list: number[], share: number) => sorted(list)[Math.round((list.length - 1) * share)];
/** The middle, and between which numbers the middle half of the deals lies */
const spread = (list: number[]) => `${at(list, 0.5)} (${at(list, 0.25)}–${at(list, 0.75)})`;

function report(place: string) {
  const played = Object.entries(WAYS).map(([name, way], i) => ({ name, games: Array.from({ length: deals }, (_, n) => playOut(place, n + 1, way, inventory && i === 0)) }));
  const [first] = played;
  if (projects) return played.map(({ name, games }) => {
    const success = games.filter(g => g.complete);
    const sum = games.reduce((n, g) => n + g.paid, 0);
    return [place, name, success.length, sum, games.filter(g => g.chapters.length >= 4).length,
      games[0].paid, games[0].complete, games.reduce((n, g) => n + g.losses, 0)].join(' ');
  }).join('\n');
  const lines = [`\n### ${place}\n`, '| Way | Species | Losses | Turn of chapters 1, 2, 3, 4 | Finished | Spare effort a turn, 45–60 | Against the first: more, same, fewer species |', '|---|---|---|---|---|---|---|'];
  for (const { name, games } of played) {
    const turn = (c: number) => { const list = games.flatMap(g => g.chapters[c] ?? []); return list.length * 2 > deals ? at(list, 0.5) : '–'; };
    const against = games.map((g, i) => Math.sign(g.species - first.games[i].species));
    lines.push(`| ${name} | ${spread(games.map(g => g.species))} | ${spread(games.map(g => g.losses))} | ${[0, 1, 2, 3].map(turn).join(', ')} | ${games.filter(g => g.chapters.length >= 4).length}/${deals} | ${spread(games.map(g => Math.round(g.spare)))} | ${name === first.name ? '' : [1, 0, -1].map(s => against.filter(a => a === s).length).join(', ')} |`);
  }
  if (bankTrial) {
    lines.push('', `Unprotected scheduled floods after turn 30, and games with three of the same bank kinds surviving one:`);
    for (const { name, games } of played) {
      lines.push(`- ${name}: ${games.filter(g => g.lateFloods > 0).length}/${deals} encountered a flood; ${games.filter(g => g.bankGoalAt !== undefined).length}/${deals} met the candidate. Seed 1 first met it at turn ${games[0].bankGoalAt ?? 'never'}.`);
    }
  }
  if (pondTrial) {
    lines.push('', 'Three consecutive Ends with a beaver, two food-plant kinds and water at least 2:');
    for (const { name, games } of played) {
      lines.push(`- ${name}: ${games.filter(g => g.pondGoalAt !== undefined).length}/${deals} met the candidate, ${games.filter(g => g.pondLateGoalAt !== undefined).length}/${deals} also for three Ends after turn 30; dealt food kinds ranged from ${Math.min(...games.map(g => g.foodKinds))} to ${Math.max(...games.map(g => g.foodKinds))}. Seed 1 first met it at turn ${games[0].pondGoalAt ?? 'never'}.`);
    }
  }
  if (fenceTrial) {
    lines.push('', 'Three fenced browsed plant kinds above their count at fencing for three consecutive Ends after turn 30:');
    for (const { name, games } of played) {
      lines.push(`- ${name}: ${games.filter(g => g.fenceGoalAt !== undefined).length}/${deals} met the candidate; ${games.filter(g => g.fencedKinds >= 3).length}/${deals} fenced three. Seed 1 first met it at turn ${games[0].fenceGoalAt ?? 'never'}.`);
      if (process.env.FENCE_TRACE === '1') games.forEach((g, i) => lines.push(`  - Seed ${i + 1}: ${g.fenceStatus.join('; ') || 'none'}; goal ${g.fenceGoalAt ?? 'not met'}`));
    }
  }
  if (inventory) {
    const jobs: Partial<Record<Move['type'], number>> = {};
    for (const game of first.games) for (const job of game.offered) jobs[job] = (jobs[job] ?? 0) + 1;
    lines.push('', `Jobs with a price at least once in ${deals} early-groups games: ` + Object.entries(jobs).map(([type, count]) => `${type} ${count}`).join(', '));
  }
  lines.push('', `Jobs actually chosen in ${deals} games:`);
  for (const { name, games } of played) {
    const jobs: Record<string, number> = {};
    for (const game of games) for (const [type, count] of Object.entries(game.chosen)) jobs[type] = (jobs[type] ?? 0) + count;
    lines.push(`- ${name}: ${Object.entries(jobs).map(([type, count]) => `${type} ${count}`).join(', ') || 'none'}`);
  }
  const buys: Record<string, number> = {};
  for (const g of first.games) for (const [type, n] of Object.entries(g.couldBuy)) buys[type] = (buys[type] ?? 0) + n;
  lines.push('', 'Could still be paid for as the turn ended, share of turns 45–60: ' + Object.entries(buys).sort((a, b) => b[1] - a[1]).map(([type, n]) => `${type} ${Math.round(100 * n / deals / 15)}%`).join(', '));
  return lines.join('\n');
}

const [, file, asked] = process.argv;
if (asked) console.log(report(asked));
else {
  const places = projects ? Object.keys(windows) : decks.map(d => d.id);
  const reports: string[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.floor(availableParallelism() / 2)) }, async () => {
    for (let i; (i = next++) < places.length;) {
      reports[i] = await new Promise((done, fail) => {
        const child = spawn(process.execPath, [...process.execArgv, fileURLToPath(new URL(file, import.meta.url)), places[i]], { stdio: ['ignore', 'pipe', 'inherit'] });
        let out = '';
        child.stdout.on('data', d => { out += d; });
        child.on('close', code => (code === 0 ? done(out.trimEnd()) : fail(new Error(places[i] + ' failed'))));
      });
    }
  }));
  console.log(reports.join('\n'));
}
