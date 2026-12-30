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
import { isOver } from '../../src/lib/ground';
import { movesFrom } from '../../src/lib/puzzle';
import { seededRandom } from '../../src/lib/random';
import { choose, end, type Policy, type Way } from './bot';

const TURNS = 60;
const deals = Number(process.env.DEALS ?? 24);
const { species, symbiosis, decks } = buildIndexes([basePack, francePack]);

const usual: Way = { volunteersFrom: 0, hunt: true, cull: 'unhunted' };
const WAYS: Record<string, { way: Way; policy?: Policy }> = {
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

function playOut(place: string, n: number, { way, policy = 'care' }: (typeof WAYS)[string]) {
  const deck = decks.find(d => d.id === place)!;
  const board = wildGameIn(deck, species, symbiosis, `long-w${n}` + (deck.on_map ? `~${deck.on_map.start}` : ''))!;
  const random = seededRandom(`${place}/${n}`);
  let state = startGame(board);
  const chapters: number[] = [];
  const spare: number[] = [];
  const couldBuy: Record<string, number> = {};
  const chosen: Record<string, number> = {};
  while (state.turn < TURNS) {
    for (let move = choose(board, state, policy, random, way); move.type !== 'end'; move = choose(board, state, policy, random, way)) {
      if (move.type !== 'add') chosen[move.type] = (chosen[move.type] ?? 0) + 1;
      state = play(board, state, move);
    }
    if (state.turn >= TURNS - 15) {
      spare.push(state.effort);
      for (const type of new Set(movesFrom(board, state).map(m => m.type))) couldBuy[type] = (couldBuy[type] ?? 0) + 1;
    }
    state = play(board, state, end);
    if (isOver(state)) {
      chapters.push(state.turn);
      state = play(board, state, { type: 'goOn' });
    }
  }
  return { species: state.patch.length, losses: state.lost.length, chapters, spare: spare.reduce((a, b) => a + b, 0) / spare.length, couldBuy, chosen };
}

const sorted = (list: number[]) => [...list].sort((a, b) => a - b);
const at = (list: number[], share: number) => sorted(list)[Math.round((list.length - 1) * share)];
/** The middle, and between which numbers the middle half of the deals lies */
const spread = (list: number[]) => `${at(list, 0.5)} (${at(list, 0.25)}–${at(list, 0.75)})`;

function report(place: string) {
  const played = Object.entries(WAYS).map(([name, way]) => ({ name, games: Array.from({ length: deals }, (_, n) => playOut(place, n + 1, way)) }));
  const [first] = played;
  const lines = [`\n### ${place}\n`, '| Way | Species | Losses | Turn of chapters 1, 2, 3, 4 | Finished | Spare effort a turn, 45–60 | Against the first: more, same, fewer species |', '|---|---|---|---|---|---|---|'];
  for (const { name, games } of played) {
    const turn = (c: number) => { const list = games.flatMap(g => g.chapters[c] ?? []); return list.length * 2 > deals ? at(list, 0.5) : '–'; };
    const against = games.map((g, i) => Math.sign(g.species - first.games[i].species));
    lines.push(`| ${name} | ${spread(games.map(g => g.species))} | ${spread(games.map(g => g.losses))} | ${[0, 1, 2, 3].map(turn).join(', ')} | ${games.filter(g => g.chapters.length >= 4).length}/${deals} | ${spread(games.map(g => Math.round(g.spare)))} | ${name === first.name ? '' : [1, 0, -1].map(s => against.filter(a => a === s).length).join(', ')} |`);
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
  const places = decks.map(d => d.id);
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
