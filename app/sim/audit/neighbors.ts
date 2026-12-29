/** npx tsx app/sim/audit/neighbors.ts [place] [deals]. What help from no, one or all neighbors does to a new game on the map. */
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import type { Board, GameState, Help } from '../../src/lib/board';
import { wildGameIn } from '../../src/lib/decks';
import { play, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { connectedTo, helpFrom, helpFromAll } from '../../src/lib/patches';
import type { Helper } from '../../src/lib/patches';
import { seededRandom } from '../../src/lib/random';
import type { Deck } from '../../src/types';
import { choose } from './bot';

const { decks, species, symbiosis, paths } = buildIndexes([basePack]);
const [asked, count = '24'] = process.argv.slice(2);
/** The neighbors of a new game have been played for this long */
const NEIGHBOR_TURNS = 45;
const TURNS = 60;
const mean = (numbers: number[]) => (numbers.reduce((a, b) => a + b, 0) / numbers.length).toFixed(1);

function playOn(board: Board, turns: number): { state: GameState; first: number } {
  const random = seededRandom(board.seed);
  let state = startGame(board);
  let first = turns;
  for (let moves = 0; state.turn < turns && moves < 3000; moves++) {
    const next = play(board, state, isOver(state) ? { type: 'goOn' } : choose(board, state, 'care', random));
    if (next === state) break;
    if ((state.long!.chapter ?? 1) === 1 && !state.long!.wentOn && (next.long!.chapter ?? 1) > 1) first = Math.min(first, next.turn);
    state = next;
  }
  return { state, first };
}

for (const place of decks.filter(d => (asked ? d.id === asked : d.state === 'published'))) {
  const rows: Record<string, { came: number[]; first: number[]; species: number[] }> = {};
  const near = connectedTo(place.id, paths, decks);
  for (let i = 1; i <= Number(count); i++) {
    const seedFor = (deck: Deck) => `long-n${i}${deck.on_map?.start ? '~' + deck.on_map.start : ''}`;
    const helpers: Helper[] = near.map(({ deck, by }) => {
      const board = wildGameIn(deck, species, symbiosis, seedFor(deck))!;
      return { patch: { deck, board, state: playOn(board, NEIGHBOR_TURNS).state }, by };
    });
    const ones = helpers.flatMap(h => helpFrom(h.patch, place, h.by, true) ?? []);
    const one = ones.sort((a, b) => b.species.length - a.species.length)[0];
    const kinds: Record<string, Help | undefined> = { none: undefined, one, all: helpFromAll(helpers, place) ?? undefined };
    for (const [kind, help] of Object.entries(kinds)) {
      const { state, first } = playOn(wildGameIn(place, species, symbiosis, seedFor(place), undefined, help)!, TURNS);
      const row = (rows[kind] ??= { came: [], first: [], species: [] });
      row.came.push(help?.species.length ?? 0);
      row.first.push(first);
      row.species.push(state.patch.length);
    }
  }
  for (const [kind, row] of Object.entries(rows)) console.log(`${place.id} (${near.length} neighbors) ${kind}: ${mean(row.came)} come, chapter 1 at ${mean(row.first)}, ${mean(row.species)} species at turn ${TURNS}`);
}
