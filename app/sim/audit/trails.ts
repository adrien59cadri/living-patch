/**
 * `npm run audit:trails`: does it matter in which order a map is played? A simple player finishes the places one after
 * another, and those it has played help the next. MAPS=12 is enough to tell. Which places are still closed is not looked at.
 */
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import type { Help } from '../../src/lib/board';
import { wildGameIn } from '../../src/lib/decks';
import { play, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { connectedTo, helpFrom, helpFromAll, type Helper, type Patch } from '../../src/lib/patches';
import { seededRandom } from '../../src/lib/random';
import { choose, end } from './bot';

const { decks, species, symbiosis, paths } = buildIndexes([basePack]);
const maps = Number(process.env.MAPS ?? 12);
const MOST = 60;
const real = decks.map(d => d.id);
/** Ten places: the six of today, and four stand-ins that are second copies with cards of their own, each next to its twin */
const STAND_INS = ['meadow', 'backyard_wood', 'beaver_pond', 'tinicum'];
const ten = [...real, ...STAND_INS.map(id => id + '#2')];
const deckOf = (place: string) => decks.find(d => d.id === place.split('#')[0])!;
const near = (place: string, all: string[]) => {
  const id = deckOf(place).id;
  const ways = connectedTo(id, paths, decks).map(({ deck, by }) => ({ place: deck.id, by }));
  const twin = all.filter(p => p !== place && deckOf(p).id === id).map(p => ({ place: p, by: ['air'] as Helper['by'] }));
  return place.includes('#') ? twin : [...ways, ...twin];
};

interface Played { turns: number; isFinished: boolean; species: number; patch: Patch }
const kept = new Map<string, Played>();
function playPlace(place: string, map: number, help: Help | null): Played {
  const key = JSON.stringify([place, map, help]);
  const known = kept.get(key);
  if (known) return known;
  const deck = deckOf(place);
  const board = wildGameIn(deck, species, symbiosis, `long-t${map}${place.includes('#') ? 'b' : ''}` + (deck.on_map ? `~${deck.on_map.start}` : ''), undefined, help ?? undefined)!;
  const random = seededRandom(key);
  let state = startGame(board);
  let chapters = 0;
  while (state.turn < MOST && chapters < 4) {
    for (let move = choose(board, state, 'care', random); move.type !== 'end'; move = choose(board, state, 'care', random)) state = play(board, state, move);
    state = play(board, state, end);
    if (isOver(state) && ++chapters < 4) state = play(board, state, { type: 'goOn' });
  }
  const played = { turns: state.turn, isFinished: chapters === 4, species: state.patch.length, patch: { deck, board, state } };
  kept.set(key, played);
  return played;
}

/** `all`: today, a place helps all its neighbors. `one`: only the first neighbor that is played after it */
function playMap(order: string[], map: number, all: string[], gifts: 'all' | 'one') {
  const done = new Map<string, Played>();
  const spent = new Set<string>();
  let helped = 0;
  /** How often a place that got help was done sooner, at the same turn or later than without */
  const change = [0, 0, 0];
  for (const place of order) {
    const givers = near(place, all).filter(n => done.has(n.place) && !spent.has(n.place));
    const help = helpFromAll(givers.map(n => ({ patch: done.get(n.place)!.patch, by: n.by })), deckOf(place));
    if (help) helped++;
    if (gifts === 'one') givers.forEach(n => spent.add(n.place));
    const played = playPlace(place, map, help);
    if (help) change[1 + Math.sign(played.turns - playPlace(place, map, null).turns)]++;
    done.set(place, played);
  }
  const list = [...done.values()];
  return { turns: list.reduce((n, p) => n + p.turns, 0), species: list.reduce((n, p) => n + p.species, 0), finished: list.filter(p => p.isFinished).length, helped, change };
}

/** The places in some order, by chance but the same each time */
const shuffled = (list: string[], seed: string) => {
  const random = seededRandom(seed);
  return list.map(place => ({ place, at: random() })).sort((a, b) => a.at - b.at).map(x => x.place);
};
const middle = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

function report(name: string) {
  const [size, gifts] = name.split(' ') as ['six' | 'ten', 'all' | 'one'];
  const all = size === 'six' ? real : ten;
  const alone = (place: string) => middle(Array.from({ length: maps }, (_, m) => playPlace(place, m + 1, null).turns));
  const gives = (place: string) => near(place, all).reduce((sum, n) => sum + (helpFrom(playPlace(place, 1, null).patch, deckOf(n.place), n.by, true)?.species.length ?? 0), 0);
  const springs = ['beaver_pond', 'beaver_pond#2', 'meadow', 'meadow#2', 'backyard_wood', 'backyard_wood#2', 'upper_pennypack', 'pennypack', 'tinicum', 'tinicum#2'].filter(p => all.includes(p));
  const by = (value: (p: string) => number) => { const worth = new Map(all.map(p => [p, value(p)])); return [...all].sort((a, b) => worth.get(a)! - worth.get(b)!); };
  const orders: Record<string, (map: number) => string[]> = {
    'From the springs down': () => springs,
    'From the mouth up': () => [...springs].reverse(),
    'Quickest place first': (o => () => o)(by(alone)),
    'Best helper first': (o => () => o)(by(p => -gives(p))),
    ...Object.fromEntries([1, 2, 3, 4].map(n => [`By chance ${n}`, () => shuffled(all, `chance${n}`)])),
  };
  const games = Object.entries(orders).map(([way, order]) => ({ way, played: Array.from({ length: maps }, (_, m) => playMap(order(m + 1).slice(0, 6), m + 1, all, gifts)) }));
  const wins = new Map<string, number>();
  for (let m = 0; m < maps; m++) {
    const least = Math.min(...games.map(g => g.played[m].turns));
    for (const g of games) if (g.played[m].turns === least) wins.set(g.way, (wins.get(g.way) ?? 0) + 1);
  }
  const lines = [`\n### ${size === 'six' ? 'Six places' : 'Six of ten places'}, ${gifts === 'all' ? 'help for every neighbor' : 'help for one neighbor'}\n`, '| Order | Turns for six places | Species | Finished | Places that got help | They were done sooner, same, later | Fewest turns |', '|---|---:|---:|---:|---:|---|---:|'];
  for (const { way, played } of games) {
    const total = (pick: (p: (typeof played)[number]) => number) => played.reduce((n, p) => n + pick(p), 0) / maps;
    lines.push(`| ${way} | ${middle(played.map(p => p.turns))} | ${middle(played.map(p => p.species))} | ${total(p => p.finished).toFixed(1)} of 6 | ${total(p => p.helped).toFixed(1)} | ${[0, 1, 2].map(i => played.reduce((n, p) => n + p.change[i], 0)).join(', ')} | ${wins.get(way) ?? 0} of ${maps} |`);
  }
  return lines.join('\n');
}

const [, file, asked] = process.argv;
if (asked) console.log(report(asked));
else {
  const names = ['six all', 'six one', 'ten all', 'ten one'];
  const reports: string[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.floor(availableParallelism() / 2)) }, async () => {
    for (let i; (i = next++) < names.length;) reports[i] = await new Promise((done, fail) => {
      const child = spawn(process.execPath, [...process.execArgv, fileURLToPath(new URL(file, import.meta.url)), names[i]], { stdio: ['ignore', 'pipe', 'inherit'] });
      let out = '';
      child.stdout.on('data', d => { out += d; });
      child.on('close', code => (code === 0 ? done(out.trimEnd()) : fail(new Error(names[i] + ' failed'))));
    });
  }));
  console.log(reports.join('\n'));
}
