/**
 * `npm run audit:known`: can a place be finished without the trained group or the nursery, and when do native plants
 * smother weeds? Rules 24 do not have that yet. `npm run audit:known -- meadow` plays one place.
 */
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import type { GameState, Move } from '../../src/lib/board';
import { wildGameIn } from '../../src/lib/decks';
import { play, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { seededRandom } from '../../src/lib/random';
import { LONG_RULES, SMOTHER_RULES } from '../../src/lib/rules';
import { smothers } from '../../src/lib/smother';
import { choose, end } from './bot';
import type { Policy } from './bot';

const { decks, species, symbiosis } = buildIndexes([basePack, francePack]);
const DEALS = Number(process.env.DEALS ?? 24);
const LAST = 90;
/** Turns in a row without a weed, for "the ground holds" */
const CLEAN = 10;

interface Rule { name: string; without?: Move['type'][]; rules?: number; policy?: Policy }
const BEFORE = SMOTHER_RULES - 1;
const RULES: Rule[] = [
  { name: 'Everything known' },
  { name: 'Everything known, no smothering', rules: BEFORE },
  { name: 'No nursery', without: ['nursery'] },
  { name: 'No trained group', without: ['crew'] },
  { name: 'No trained group, no smothering', without: ['crew'], rules: BEFORE },
  { name: 'Random cards only', without: ['crew'], policy: 'cards' },
];

const middle = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
/** Middle turn, and in how many deals it came */
const when = (list: number[]) => { const count = list.filter(t => t < LAST).length; return `${count > list.length / 2 ? middle(list) : '–'} (${count})`; };

for (const deck of decks.filter(d => !process.argv[2] || d.id === process.argv[2])) {
  console.log(`\n${deck.id}\n| Rule | End of chapter 3 | End of chapter 4 | ${CLEAN} clean turns, after chapter 3 | Smothers from turn | Turns with weeds | Species lost |\n|---|---|---|---|---|---:|---:|`);
  for (const { name, without = [], rules = LONG_RULES, policy = 'care' } of RULES) {
    const [third, fourth, kept, begins, weedy, lost]: number[][] = [[], [], [], [], [], []];
    for (let n = 1; n <= DEALS; n++) {
      const board = wildGameIn(deck, species, symbiosis, `long-w${n}` + (deck.on_map ? `~${deck.on_map.start}` : ''), rules)!;
      const weeds = board.invaders.filter(i => !i.pest).map(i => i.species.id);
      const random = seededRandom(`k/${n}`);
      const way = { volunteersFrom: 0, hunt: true, cull: 'unhunted' as const, without };
      let state: GameState = startGame(board);
      const ends: number[] = [];
      let [clean, bad, first, held] = [0, 0, LAST, LAST];
      while (state.turn < LAST) {
        for (let move = choose(board, state, policy, random, way); move.type !== 'end'; move = choose(board, state, policy, random, way)) state = play(board, state, move);
        state = play(board, state, end);
        if (smothers(board, state)) first = Math.min(first, state.turn);
        const hasWeeds = weeds.some(id => state.cover[id] > 0);
        bad += Number(hasWeeds);
        clean = hasWeeds ? 0 : clean + 1;
        if (isOver(state)) { ends.push(state.turn); state = play(board, state, { type: 'goOn' }); }
        if (ends.length >= 3 && clean >= CLEAN) held = Math.min(held, state.turn);
      }
      third.push(ends[2] ?? LAST); fourth.push(ends[3] ?? LAST); kept.push(held); begins.push(first); weedy.push(bad); lost.push(state.lost.length);
    }
    console.log(`| ${name} | ${when(third)} | ${when(fourth)} | ${when(kept)} | ${rules === BEFORE ? '' : when(begins)} | ${middle(weedy)} | ${middle(lost)} |`);
  }
}
