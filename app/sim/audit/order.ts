/**
 * Does the order of places matter, and can every beginning open them all? A bot plays each place, and
 * notes the turn at which it meets what would open another. Run with: npx tsx app/sim/audit/order.ts
 */
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { wildGameIn } from '../../src/lib/decks';
import { LEVEL_IDS, levelMark } from '../../src/lib/level';
import { play, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { canHelp } from '../../src/lib/nursery';
import { seededRandom } from '../../src/lib/random';
import type { Board, GameState } from '../../src/lib/board';
import { progressOf } from '../../src/lib/opening';
import type { Opener } from '../../../pack-tools/lib/vocabulary';
import { POND } from '../../src/lib/water';
import { choose, end } from './bot';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const TURNS = 60;
const samples = Number(process.env.SAMPLES ?? 12);
const BEGIN = ['pennypack', 'beaver_pond', 'meadow'];
const has = (what: Opener, board: Board, state: GameState) => { const { now, needed } = progressOf(what, { board, state }); return now >= needed; };
const EVENTS: Record<string, (b: Board, s: GameState) => boolean> = {
  chapter1: (_, s) => canHelp(s),
  chapter2: (b, s) => has('chapter_2', b, s),
  nursery: (b, s) => has('shared_nursery', b, s),
  bank: (b, s) => has('living_bank', b, s),
  birds: (b, s) => has('forest_birds', b, s),
  full: (_, s) => s.water === POND,
};
type Turns = Record<string, number | null>;

function playPlace(id: string, seed: string): { at: Turns } {
  const deck = decks.find(d => d.id === id)!;
  const board = wildGameIn(deck, species, symbiosis, seed, undefined)!;
  const random = seededRandom(id + seed);
  const at: Turns = Object.fromEntries(Object.keys(EVENTS).map(k => [k, null]));
  let state = startGame(board);
  const began = Object.keys(EVENTS).filter(k => EVENTS[k](board, state));
  const look = () => {
    for (const k of Object.keys(EVENTS)) if (at[k] === null && EVENTS[k](board, state)) at[k] = state.turn;
  };
  look();
  while (state.turn < TURNS) {
    for (let move = choose(board, state, 'care', random); move.type !== 'end'; move = choose(board, state, 'care', random)) { state = play(board, state, move); look(); }
    // What a careful player does with a nursery once it can be shared
    const shared = play(board, state, { type: 'share' });
    if (shared !== state) state = shared;
    look();
    state = play(board, state, end);
    look();
    if (isOver(state)) { state = play(board, state, { type: 'goOn' }); look(); }
  }
  if (began.length > 0) for (const k of began) at[k] = 0;
  return { at };
}

const median = (of: number[]) => [...of].sort((a, b) => a - b)[Math.floor(of.length / 2)];

/** What opens a place: any one of these, each something that happens in one patch. `*` is any patch */
type Rule = [place: string, event: string][];
const PLANS: Record<string, { wood: Rule; marsh: Rule }> = {
  'as first written': { wood: [['pennypack', 'birds'], ['*', 'nursery']], marsh: [['pennypack', 'bank'], ['beaver_pond', 'full']] },
  'pond: chapter 2': { wood: [['pennypack', 'birds'], ['*', 'nursery']], marsh: [['pennypack', 'bank'], ['beaver_pond', 'chapter2']] },
  'birds from either': { wood: [['pennypack', 'birds'], ['meadow', 'birds']], marsh: [['pennypack', 'bank'], ['beaver_pond', 'chapter2']] },
  'birds of the meadow, nursery anywhere': { wood: [['meadow', 'birds'], ['*', 'nursery']], marsh: [['pennypack', 'bank'], ['beaver_pond', 'chapter2']] },
  /** The one in the pack */
  'birds of the meadow, nursery of the creek': { wood: [['meadow', 'birds'], ['pennypack', 'nursery']], marsh: [['pennypack', 'bank'], ['beaver_pond', 'chapter2']] },
};

/** The fewest turns, all patches together, until every place is open. A new patch adds its own turns */
function fewest(begin: string, { wood, marsh }: { wood: Rule; marsh: Rule }, at: Record<string, Turns>): { turns: number; by: string } {
  const spell = (rule: Rule) => rule.flatMap(([place, event]) => (place === '*' ? BEGIN : [place]).map(p => ({ place: p, event, turn: at[p][event] ?? Infinity })));
  const first = at[begin].chapter1 ?? Infinity;
  let best = { turns: Infinity, by: 'never' };
  for (const a of spell(wood)) for (const b of spell(marsh)) {
    const spent: Record<string, number> = { [begin]: first };
    for (const { place, turn } of [a, b]) spent[place] = Math.max(spent[place] ?? 0, turn);
    const turns = Object.values(spent).reduce((x, y) => x + y, 0);
    if (turns < best.turns) best = { turns, by: `${a.place} ${a.event} + ${b.place} ${b.event}` };
  }
  return best;
}

for (const level of LEVEL_IDS) {
  const seeds = Array.from({ length: samples }, (_, i) => `long-${levelMark(level)}w${String(i).padStart(4, '0')}`);
  const games = seeds.map(seed => Object.fromEntries(BEGIN.map(id => [id, playPlace(id, seed).at])));
  console.log(`\n${level}, ${samples} games. The turn at which the middle one gets there, and how many do within ${TURNS} turns`);
  for (const id of BEGIN) console.log(' ', id.padEnd(12), Object.keys(EVENTS).map(k => {
    const turns = games.map(g => g[id][k]);
    return `${k} ${median(turns.map(t => t ?? Infinity))} (${turns.filter(t => t !== null).length})`;
  }).join(' · '));
  for (const [name, plan] of Object.entries(PLANS)) {
    console.log(`  ${name}`);
    for (const begin of BEGIN) {
      const all = games.map(g => fewest(begin, plan, g));
      const ways = all.reduce<Record<string, number>>((n, { by }) => ({ ...n, [by]: (n[by] ?? 0) + 1 }), {});
      const alone = all.filter(({ by }) => by.split(' + ').every(part => part.startsWith(begin))).length;
      console.log(`    ${begin.padEnd(12)} ${median(all.map(a => a.turns))} turns, open in ${all.filter(a => a.turns < Infinity).length}, from this patch alone in ${alone}. ${Object.entries(ways).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([w, n]) => `${w}: ${n}`).join('; ')}`);
    }
  }
}
