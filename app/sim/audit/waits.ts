/**
 * `npm run audit:waits`: what if a place cannot be finished without a neighbor? A simple player plays each place of the
 * Pennsylvania map once, and the map is then put together from those games in every order. MAPS=24 takes under a minute.
 */
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { wildGameIn } from '../../src/lib/decks';
import { play, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { OPEN_COST } from '../../src/lib/numbers';
import { progressOf } from '../../src/lib/opening';
import { incomeOf } from '../../src/lib/prices';
import { seededRandom } from '../../src/lib/random';
import type { Opener } from '../../../pack-tools/lib/vocabulary';
import { choose, end } from './bot';

const { decks, species, symbiosis } = buildIndexes([basePack]);
const MAPS = Number(process.env.MAPS ?? 24);
const LAST = 120;
const OPENERS: Opener[] = ['chapter_2', 'living_bank', 'forest_birds'];

interface Game { chapters: number[]; met: Partial<Record<Opener, number>>; effort: number[]; income: number }
/** At which turn a place ends each chapter and gets what opens another, played on its own */
function playPlace(id: string, map: number): Game {
  const deck = decks.find(d => d.id === id)!;
  const board = wildGameIn(deck, species, symbiosis, `long-w${map}` + (deck.on_map ? `~${deck.on_map.start}` : ''))!;
  const random = seededRandom(`${id}/${map}`);
  let state = startGame(board);
  const game: Game = { chapters: [], met: {}, effort: [], income: 0 };
  const look = () => { for (const what of OPENERS) { const { now, needed } = progressOf(what, { board, state }); if (now >= needed) game.met[what] ??= state.turn; } };
  while (state.turn < LAST && game.chapters.length < 4) {
    for (let move = choose(board, state, 'care', random); move.type !== 'end'; move = choose(board, state, 'care', random)) state = play(board, state, move);
    state = play(board, state, end);
    game.effort[state.turn] = state.effort;
    if (isOver(state)) { game.chapters.push(state.turn); state = play(board, state, { type: 'goOn' }); }
    look();
  }
  game.income = incomeOf(board, state);
  return game;
}

/** A place stops at the end of a chapter until another has reached one, or has paid to open a stream */
interface Wait { place: string; after: number; needs: string; chapter: number; pays?: boolean }
const EELS: Wait = { place: 'pennypack', after: 3, needs: 'pennypack_mouth', chapter: 2 };
const DAMS: Wait = { place: 'tinicum', after: 3, needs: 'pennypack', chapter: 1, pays: true };
const RULES: Record<string, Wait[]> = { 'As today': [], 'Lower Pennypack waits for eels': [EELS], 'Tinicum waits for open dams': [DAMS], 'Both': [EELS, DAMS] };

interface Run { stuck: boolean; four: number; all: number; waited: Record<string, number>; visits: number }
/** Plays the first place in the order that can go on, until it is finished or has to wait */
function playMap(order: string[], games: Map<string, Game>, waits: Wait[]): Run {
  const turn = new Map<string, number>();
  const waited: Record<string, number> = {};
  const since = new Map<Wait, number>();
  const paid = new Set<Wait>();
  let [all, four, visits] = [0, 0, 0];
  const at = (id: string) => turn.get(id) ?? 0;
  const endOf = (id: string, chapter: number) => games.get(id)!.chapters[chapter - 1] ?? LAST;
  const isDone = (id: string) => at(id) >= endOf(id, 4);
  const isOpen = (id: string) => {
    if (turn.has(id)) return true;
    const { waits_for: rule } = decks.find(d => d.id === id)!;
    return rule ? rule.some(w => at(w.place) >= (games.get(w.place)!.met[w.what] ?? Infinity)) : true;
  };
  const isMet = (w: Wait) => at(w.needs) >= endOf(w.needs, w.chapter) && (!w.pays || paid.has(w));
  for (let step = 0; step < 100; step++) {
    if (order.every(isDone)) return { stuck: false, four, all, waited, visits };
    // Going back to pay for the dams: save there until it is enough
    for (const w of waits) if (w.pays && since.has(w) && !paid.has(w) && at(w.needs) >= endOf(w.needs, w.chapter)) {
      const { effort, income } = games.get(w.needs)!;
      all += Math.ceil(Math.max(0, OPEN_COST - (effort[at(w.needs)] ?? 0)) / income);
      visits++;
      paid.add(w);
    }
    const stopOf = (id: string) => waits.find(w => w.place === id && !isMet(w));
    const next = order.find(id => isOpen(id) && !isDone(id) && !(stopOf(id) && at(id) >= endOf(id, stopOf(id)!.after)));
    if (!next) return { stuck: true, four, all, waited, visits };
    for (const w of waits) if (w.place === next && since.has(w)) { waited[w.place] = all - since.get(w)!; since.delete(w); }
    const stop = stopOf(next);
    // Leaves too when a place that was wanted earlier opens or can go on
    const goals = [stop ? endOf(next, stop.after) : endOf(next, 4), ...Object.values(games.get(next)!.met), ...games.get(next)!.chapters].filter(t => t > at(next));
    const to = Math.min(...goals);
    all += to - at(next);
    if (!turn.has(next)) visits++;
    turn.set(next, to);
    if (stop && to >= endOf(next, stop.after)) since.set(stop, all);
    if (!four && order.filter(isDone).length === 4) four = all;
  }
  return { stuck: true, four, all, waited, visits };
}

const permute = (list: string[]): string[][] => (list.length < 2 ? [list] : list.flatMap((x, i) => permute([...list.slice(0, i), ...list.slice(i + 1)]).map(rest => [x, ...rest])));
const at = (list: number[], share: number) => [...list].sort((a, b) => a - b)[Math.round((list.length - 1) * share)];
const spread = (list: number[]) => (list.length ? `${at(list, 0.5)} (${at(list, 0)}–${at(list, 1)})` : '–');

const orders = permute(decks.map(d => d.id));
const maps = Array.from({ length: MAPS }, (_, m) => new Map(decks.map(d => [d.id, playPlace(d.id, m + 1)])));
console.log(`${orders.length} orders of ${decks.length} places, on ${MAPS} maps. Middle (least–most)\n`);
console.log('| Rule | Stuck | Turns for four places | Turns for all | Lower Pennypack waited | Tinicum waited | Had to wait: Lower, Tinicum |\n|---|---:|---|---|---|---|---|');
for (const [name, waits] of Object.entries(RULES)) {
  const runs = maps.flatMap(games => orders.map(order => playMap(order, games, waits)));
  const waited = (id: string) => runs.flatMap(r => (r.waited[id] === undefined ? [] : [r.waited[id]]));
  const share = (id: string) => `${Math.round(100 * waited(id).length / runs.length)}%`;
  console.log(`| ${name} | ${runs.filter(r => r.stuck).length} | ${spread(runs.map(r => r.four))} | ${spread(runs.map(r => r.all))} | ${spread(waited('pennypack'))} | ${spread(waited('tinicum'))} | ${share('pennypack')}, ${share('tinicum')} |`);
}
