/**
 * `npm run audit:goals`: three other ways for a daily patch to begin, each with a goal for the day. How often do simple
 * players reach it, does more than one way work, and does ending turns not? The starts are made here, not in the game.
 */
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import type { Board, GameState } from '../../src/lib/board';
import { puzzleParts } from '../../src/lib/decks';
import { buildBoard } from '../../src/lib/deal';
import { play, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { canDo } from '../../src/lib/prices';
import { seededRandom } from '../../src/lib/random';
import { chainSteps } from '../../src/lib/score';
import { choose, end, type Policy } from './bot';

const DEALS = Number(process.env.DEALS ?? 24);
const { species, symbiosis, decks } = buildIndexes([basePack, francePack]);
const isPlant = (b: Board, id: string) => !b.needs.has(id);
const animals = (b: Board, s: GameState) => s.patch.filter(id => !isPlant(b, id)).length;
const hunters = (b: Board, s: GameState) => [...chainSteps(b, s.patch).values()].filter(step => step >= 2).length;
/** Insect pests can't be pulled out */
const weeds = (b: Board, s: GameState) => b.invaders.filter(i => !i.pest && s.cover[i.species.id] > 0).map(i => i.species.id);
const without = (s: GameState, gone: string[]): GameState => ({ ...s, patch: s.patch.filter(id => !gone.includes(id)) });

const STARTS: Record<string, (b: Board, s: GameState) => GameState> = {
  // Four deer are here, and have eaten one of the plants
  'Too many deer': (b, s) => ({ ...without(s, s.patch.filter(id => isPlant(b, id)).slice(-1)), herd: 4, mostDeer: 4 }),
  // Every plant that is a weed in the deal is here already and has spread twice
  'Overrun by weeds': (b, s) => ({ ...s, cover: Object.fromEntries(b.invaders.filter(i => !i.pest).map(i => [i.species.id, 2])) }),
  // One plant is left
  'Nearly bare ground': (_, s) => without(s, s.patch.slice(1)),
};
const GOALS: Record<string, (b: Board, s: GameState, lostLately: number) => boolean> = {
  'At most 2 deer and 10 plants': (b, s) => s.herd <= 2 && s.patch.length - animals(b, s) >= 10,
  'No weed left and 8 animals': (b, s) => weeds(b, s).length === 0 && animals(b, s) >= 8,
  '4 hunters stay': (b, s) => hunters(b, s) >= 4,
  '20 species, none lost for 4 turns': (_, s, lostLately) => s.patch.length >= 20 && lostLately === 0,
};
/** What a player looks after first. The rest of the effort goes to cards */
const PLAYERS: Record<string, { policy: Policy; first?: 'cull' | 'pull' | 'fence' } | null> = {
  'Only ends turns': null,
  'Plants what fits': { policy: 'cards' },
  'Weeds, then plants': { policy: 'cards', first: 'pull' },
  'Deer, then plants': { policy: 'cards', first: 'cull' },
  'All care': { policy: 'care' },
  'All care, no groups': { policy: 'noVolunteers' },
};

function playOut(board: Board, from: GameState, player: (typeof PLAYERS)[string], seed: string): { state: GameState; lostLately: number } {
  const random = seededRandom(seed);
  let state = from;
  /** How many were lost by the end of each turn */
  const lost = [0];
  while (!isOver(state)) {
    for (let n = 0; player && n < 60; n++) {
      const first = player.first === 'cull' && state.herd >= 3 && !state.isHunted ? { type: 'cull' as const }
        : player.first === 'pull' && weeds(board, state).length > 0 ? { type: 'pull' as const, id: weeds(board, state)[0] } : null;
      if (first && !canDo(board, state, first)) break;
      const move = first ?? choose(board, state, player.policy, random);
      if (move.type === 'end') break;
      state = play(board, state, move);
    }
    state = play(board, state, end);
    lost.push(state.lost.length);
  }
  return { state, lostLately: lost.at(-1)! - lost.at(-5)! };
}

/** For each start, goal and place, how often each player reached it */
const places = new Map<string, number[]>();
for (const [start, begin] of Object.entries(STARTS)) {
  console.log(`\n### ${start}\n\n| Player | ${Object.keys(GOALS).join(' | ')} |\n|---|${Object.keys(GOALS).map(() => '---:').join('|')}|`);
  for (const [name, player] of Object.entries(PLAYERS)) {
    const met = Object.keys(GOALS).map(() => 0);
    let games = 0;
    for (const deck of decks) for (let i = 1; i <= DEALS; i++) {
      const board = buildBoard(...puzzleParts(deck, species, symbiosis, `goal${i}`))!;
      const last = playOut(board, begin(board, startGame(board)), player, `${deck.id}/${i}`);
      games++;
      Object.entries(GOALS).forEach(([label, goal], g) => {
        const isMet = goal(board, last.state, last.lostLately);
        if (isMet) met[g]++;
        const key = [start, label, deck.name].join('/');
        const row = places.get(key) ?? places.set(key, Object.keys(PLAYERS).map(() => 0)).get(key)!;
        if (isMet) row[Object.keys(PLAYERS).indexOf(name)]++;
      });
    }
    console.log(`| ${name} | ${met.map(n => Math.round(100 * n / games) + '%').join(' | ')} |`);
  }
}

const PAIRS = [['Too many deer', 'At most 2 deer and 10 plants'], ['Overrun by weeds', 'No weed left and 8 animals'], ['Nearly bare ground', '20 species, none lost for 4 turns']];
console.log(`\n### Each place\n\nThe best player, and how many of the ${Object.keys(PLAYERS).length} reach the goal in a quarter of the deals\n\n| Place | ${PAIRS.map(p => p.join(': ')).join(' | ')} |\n|---|---:|---:|---:|`);
for (const deck of decks) console.log(`| ${deck.name} | ${PAIRS.map(pair => {
  const row = places.get([...pair, deck.name].join('/'))!;
  return `${Math.round(100 * Math.max(...row) / DEALS)}%, ${row.filter(n => n >= DEALS / 4).length} players`;
}).join(' | ')} |`);
