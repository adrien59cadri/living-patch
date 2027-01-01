/** Paper comparison on matched archive deals, not a playable campaign board. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { wildGameIn } from '../../src/lib/decks';
import { play, startGame } from '../../src/lib/game';
import { isOver, isPlant } from '../../src/lib/ground';
import { CLOSES_EVERY, isOpenLife, THICKET } from '../../src/lib/land';
import { MOW_PART_COST, MOW_PLAN_COST } from '../../src/lib/numbers';
import { seededRandom } from '../../src/lib/random';
import { choose, end, type Way } from './bot';

const deals = Number(process.env.DEALS ?? 24);
assert(Number.isInteger(deals) && deals > 0);
const { decks, species, symbiosis } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'meadow')!;
const way: Way = { volunteersFrom: 0, hunt: true, cull: 'unhunted', without: ['mow', 'mow_part', 'mow_plan'] };
const plans = ['leave', 'whole', 'same', 'rotate', 'automatic'] as const;

function trial(n: number, plan: typeof plans[number]) {
  const seed = `long-w${n}` + (deck.on_map ? `~${deck.on_map.start}` : '');
  const board = wildGameIn(deck, species, symbiosis, seed)!;
  const random = seededRandom('meadow/' + seed);
  let state = startGame(board);
  let ages = [0, 0, 0];
  let cuts = 0;
  let paid = 0;
  let automatic = false;
  let streak = 0;
  let met = 0;
  let bare = 0;
  let closed = 0;
  while (state.turn < 48) {
    if (plan === 'automatic' && cuts >= 3 && !automatic && state.effort >= MOW_PLAN_COST) {
      automatic = true;
      paid += MOW_PLAN_COST;
      state = { ...state, effort: state.effort - MOW_PLAN_COST };
    }
    const whole = plan === 'whole';
    const price = automatic ? 0 : MOW_PART_COST * (whole ? 3 : 1);
    if (plan !== 'leave' && state.turn >= 6 && state.turn % (whole ? 6 : 2) === 0 && state.effort >= price) {
      const part = plan === 'same' ? 0 : cuts % 3;
      ages = ages.map((age, i) => whole || i === part ? 0 : age);
      cuts += whole ? 3 : 1;
      paid += price;
      state = { ...state, effort: state.effort - price };
    }
    for (let i = 0; ; i++) {
      assert(i < 100);
      const move = choose(board, state, 'care', random, way);
      if (move.type === 'end') break;
      state = play(board, state, move);
    }
    // Project parcel closure onto the existing single woody step for the next End.
    const woody = Math.min(THICKET, Math.floor(Math.max(...ages) / CLOSES_EVERY));
    state = play(board, { ...state, woody }, end);
    const refuge = ages.some(t => t >= 3 && t < THICKET * CLOSES_EVERY);
    const open = woody < THICKET;
    if (state.turn > 12) {
      if (!refuge) bare++;
      if (!open) closed++;
      const plants = state.patch.filter(id => {
        const s = board.speciesById.get(id)!;
        return isPlant(s) && isOpenLife(s);
      });
      const animals = state.patch.filter(id => board.needs.has(id));
      streak = open && refuge && plants.length >= 3 && animals.length >= 4 ? streak + 1 : 0;
      if (!met && streak >= 6) met = state.turn;
    }
    ages = ages.map(t => t + 1);
    if (isOver(state)) state = play(board, state, { type: 'goOn' });
  }
  return { seed, met, cuts, paid, automatic, bare, closed, losses: state.lost.length };
}

for (const plan of plans) {
  const games = Array.from({ length: deals }, (_, i) => trial(i + 1, plan));
  const total = (key: 'cuts' | 'paid' | 'bare' | 'closed' | 'losses') => games.reduce((n, g) => n + g[key], 0);
  console.log(JSON.stringify({ plan, deals, met: games.filter(g => g.met).length, trained: games.filter(g => g.automatic).length,
    cuts: total('cuts'), paid: total('paid'), bare: total('bare'), closed: total('closed'), losses: total('losses'), first: games[0] }));
}
