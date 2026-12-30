/**
 * `npm run audit:known`: can a place be finished without the trained group or the nursery, and what if native plants
 * smothered weeds? The smothering is done here, not in the game. `npm run audit:known -- meadow` plays one place.
 */
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import type { Board, GameState, Move } from '../../src/lib/board';
import { wildGameIn } from '../../src/lib/decks';
import { play, startGame } from '../../src/lib/game';
import { countOf, isOver, isPlant } from '../../src/lib/ground';
import { THRIVING_AT } from '../../src/lib/numbers';
import { seededRandom } from '../../src/lib/random';
import { choose, end } from './bot';
import type { Policy } from './bot';

const { decks, species, symbiosis } = buildIndexes([basePack]);
const DEALS = Number(process.env.DEALS ?? 24);
const LAST = 90;
/** Turns in a row without a weed, for "the ground holds" */
const CLEAN = 10;

interface Rule { name: string; without?: Move['type'][]; /** Kinds of thriving native plants from which weeds shrink: that shade, that cover the ground, or both together */ holds?: { shade?: number; ground?: number; any?: number }; /** The first chapter in which they do */ from?: number; policy?: Policy }
const RULES: Rule[] = [
  { name: 'Everything known' },
  { name: 'No nursery', without: ['nursery'] },
  { name: 'No trained group', without: ['crew'] },
  ...[15, 20].map(any => ({ name: `No trained group, smothered from ${any} kinds`, without: ['crew' as const], holds: { any } })),
  ...[[4, 6], [6, 8], [8, 10]].map(([shade, ground]) => ({ name: `Smothered from ${shade} that shade and ${ground} on the ground, from chapter 3`, without: ['crew' as const], holds: { shade, ground }, from: 3 })),
  ...[8, 12].map(ground => ({ name: `Smothered from ${ground} on the ground, from chapter 3`, without: ['crew' as const], holds: { ground }, from: 3 })),
  { name: 'Random cards only, smothered from 6 on the ground', without: ['crew'], holds: { ground: 6 }, policy: 'cards' },
];

/** Trees, shrubs and vines shade. The other plants cover the ground */
const SHADES = new Set(['tree', 'shrub', 'vine']);
function isHeld(board: Board, state: GameState, { shade = 0, ground = 0, any = 0 }: NonNullable<Rule['holds']>): boolean {
  const thriving = state.patch.filter(id => isPlant(board.speciesById.get(id)!) && countOf(board, state, id) >= THRIVING_AT);
  const high = thriving.filter(id => SHADES.has(board.speciesById.get(id)!.form)).length;
  return high >= shade && thriving.length - high >= ground && thriving.length >= any;
}

const middle = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
/** Middle turn, and in how many deals it came */
const when = (list: number[]) => { const count = list.filter(t => t < LAST).length; return `${count > list.length / 2 ? middle(list) : '–'} (${count})`; };

for (const deck of decks.filter(d => !process.argv[2] || d.id === process.argv[2])) {
  console.log(`\n${deck.id}\n| Rule | End of chapter 3 | End of chapter 4 | ${CLEAN} clean turns, after chapter 3 | Smothers from turn | Turns with weeds | Species lost |\n|---|---|---|---|---|---:|---:|`);
  for (const { name, without = [], holds, from: since = 1, policy = 'care' } of RULES) {
    const [third, fourth, kept, begins, weedy, lost]: number[][] = [[], [], [], [], [], []];
    for (let n = 1; n <= DEALS; n++) {
      const board = wildGameIn(deck, species, symbiosis, `long-w${n}` + (deck.on_map ? `~${deck.on_map.start}` : ''))!;
      const weeds = board.invaders.filter(i => !i.pest).map(i => i.species.id);
      const random = seededRandom(`k/${n}`);
      const way = { volunteersFrom: 0, hunt: true, cull: 'unhunted' as const, without };
      let state: GameState = startGame(board);
      const ends: number[] = [];
      let [clean, bad, first, held] = [0, 0, LAST, LAST];
      while (state.turn < LAST) {
        for (let move = choose(board, state, policy, random, way); move.type !== 'end'; move = choose(board, state, policy, random, way)) state = play(board, state, move);
        state = play(board, state, end);
        if (holds && (state.long?.chapter ?? 1) >= since && isHeld(board, state, holds)) {
          first = Math.min(first, state.turn);
          // Each weed loses a step, and one that was pulled out does not grow back
          const cover = Object.entries(state.cover).map(([id, c]): [string, number] => [id, weeds.includes(id) ? c - 1 : c]);
          state = { ...state, cover: Object.fromEntries(cover.filter(([, c]) => c > 0)), regrowing: Object.fromEntries(Object.entries(state.regrowing).filter(([id]) => !weeds.includes(id))) };
        }
        const hasWeeds = weeds.some(id => state.cover[id] > 0);
        bad += Number(hasWeeds);
        clean = hasWeeds ? 0 : clean + 1;
        if (isOver(state)) { ends.push(state.turn); state = play(board, state, { type: 'goOn' }); }
        if (ends.length >= 3 && clean >= CLEAN) held = Math.min(held, state.turn);
      }
      third.push(ends[2] ?? LAST); fourth.push(ends[3] ?? LAST); kept.push(held); begins.push(first); weedy.push(bad); lost.push(state.lost.length);
    }
    console.log(`| ${name} | ${when(third)} | ${when(fourth)} | ${when(kept)} | ${holds ? when(begins) : ''} | ${middle(weedy)} | ${middle(lost)} |`);
  }
}
