/** The best that can be done with a deal, and a daily patch worth playing. */
import type { Species, Symbiosis } from '../types';
import type { Board, DeckRules, GameState, Goal, Move, Puzzle } from './board';
import { buildBoard } from './deal';
import { endTurn, play, startGame } from './game';
import { isOver } from './ground';
import { eatenNext } from './herd';
import { nearbyOf } from './needs';
import { TURNS, WISH_BONUS } from './numbers';
import { canAdd, canDo } from './prices';
import { seededRandom } from './random';
import { totalOf, wishOf } from './score';

/** Share of the best score found that earns one, two and three stars */
const STAR_SHARES = [0.25, 0.55, 0.85];

/** Every move that can be paid for now. */
export function movesFrom(board: Board, state: GameState): Move[] {
  const all: Move[] = [
    ...state.row.map((id): Move => ({ type: 'add', id })),
    ...board.invaders.map((i): Move => ({ type: 'pull', id: i.species.id })),
    ...eatenNext(board, state).map((id): Move => ({ type: 'fence', id })),
    ...[...state.row, ...nearbyOf(board, state), ...state.patch].map((id): Move => ({ type: 'box', id })),
    { type: 'cull' }, { type: 'wall' }, { type: 'hunt' }, { type: 'volunteer' }, { type: 'protect' }, { type: 'dam' }, { type: 'drain' }, { type: 'pond' }, { type: 'crew' }, { type: 'deer_fence' }, { type: 'nursery' }, { type: 'swap' }, { type: 'mow_part' }, { type: 'mow' }, { type: 'mow_plan' }, { type: 'girdle' }, { type: 'fell' }, { type: 'gap_plan' },
  ];
  return all.filter(move => canDo(board, state, move));
}

/** Points, and what the state of the land is likely to bring in or cost in the turns left. */
function promise(board: Board, state: GameState, total: number): number {
  const left = TURNS - state.turn;
  const wish = wishOf(board, state)?.met && left > 0 ? WISH_BONUS * 0.8 : 0;
  // A wall or a hunt holds the deer off for some of the turns to come
  const harm = state.isHunted ? Math.min(1, left) : Math.max(0, Math.min(left, 6) - Math.max(0, state.wallUntil - state.turn));
  return total + wish + Math.min(left * 2, state.effort) * 0.8 + state.volunteers * left * 0.9 - Math.max(0, state.herd - 1) * harm * 0.35;
}

/** Actions in one turn that the search looks at */
const MOST_ACTIONS = 5;

/** A strong way to play on from here, found by keeping the most promising games after every action. */
export function bestGame(board: Board, from: GameState, width: number): GameState {
  type Entry = { state: GameState; worth: number };
  const best = (entries: Iterable<Entry>, count: number) => [...entries].sort((a, b) => b.worth - a.worth).slice(0, count);
  const keyOf = (s: GameState) => [[...s.patch].sort(), s.row, s.effort, s.herd, Object.entries(s.cover), JSON.stringify(s.count), s.herdBirths, JSON.stringify(s.regrowing), s.fenced, s.wallUntil, s.isHunted, s.volunteers, s.water, s.woody, s.light, s.opensAt, s.isProtected, s.held, wishOf(board, s)?.met].join('|');
  let games = [from];
  while (!isOver(games[0])) {
    const ended = new Map<string, Entry>();
    let open = games;
    for (let action = 0; action <= MOST_ACTIONS && open.length > 0; action++) {
      const next = new Map<string, Entry>();
      for (const state of open) {
        const after = endTurn(board, state);
        const key = keyOf(after);
        if (!ended.has(key)) ended.set(key, { state: after, worth: promise(board, after, totalOf(board, after)) });
        if (action === MOST_ACTIONS) continue;
        for (const move of movesFrom(board, state)) {
          // Reducing the herd looks good early on, and would spoil this wish
          if ((move.type === 'cull' || move.type === 'hunt') && board.wish?.kind === 'no_cull') continue;
          const acted = play(board, state, move);
          const actedKey = keyOf(acted);
          if (!next.has(actedKey)) next.set(actedKey, { state: acted, worth: promise(board, acted, totalOf(board, acted)) });
        }
      }
      open = best(next.values(), width).map(e => e.state);
    }
    games = best(ended.values(), width).map(e => e.state);
  }
  return games.sort((a, b) => totalOf(board, b) - totalOf(board, a))[0];
}

/**
 * A strong score for this puzzle, and the scores that earn each star. The search sees the whole
 * deck, which a player cannot, so stars ask for less.
 */
function goalFor(board: Board, width = 8): Goal {
  const end = bestGame(board, startGame(board), width);
  const best = totalOf(board, end);
  return { best, end, stars: STAR_SHARES.map(share => Math.max(1, Math.round(best * share))) };
}

export const starsFor = (goal: Goal, total: number) => goal.stars.filter(needed => total >= needed).length;

const MIN_BEST = 60;
const MAX_CASUAL_SHARE = 0.45;
const CASUAL_GAMES = 8;
const PUZZLE_TRIES = 24;

/** The average score of someone who adds whatever fits and never looks after the land. */
function casualScore(board: Board): number {
  const random = seededRandom(`${board.seed}/casual`);
  let sum = 0;
  for (let i = 0; i < CASUAL_GAMES; i++) {
    let state = startGame(board);
    while (!isOver(state)) {
      const open = state.row.filter(id => canAdd(board, state, id));
      state = play(board, state, open.length > 0 ? { type: 'add', id: open[Math.floor(random() * open.length)] } : { type: 'end' });
    }
    sum += totalOf(board, state);
  }
  return sum / CASUAL_GAMES;
}

/**
 * The puzzle for a seed. Some deals are thin or play themselves, so deal again until good choices
 * pay off. Settles for the deal with the highest best score when the enabled data can't do better.
 */
export function buildPuzzle(allSpecies: Species[], allSymbiosis: Symbiosis[], rules: DeckRules, seed: string): Puzzle | null {
  const rank = ({ best, end }: Goal) => best + (end.wished ? 1000 : 0);
  let fallback: Puzzle | null = null;
  for (let deal = 0; deal < PUZZLE_TRIES; deal++) {
    const board = buildBoard(allSpecies, allSymbiosis, rules, deal === 0 ? seed : `${seed}/${deal}`);
    if (!board) return null;
    const puzzle = { board: { ...board, seed }, goal: goalFor(board) };
    // The wish has to go together with a good score
    const { best, end } = puzzle.goal;
    if (end.wished && best >= MIN_BEST && casualScore(board) <= best * MAX_CASUAL_SHARE) return puzzle;
    // Without a better deal, one where the wish can come true still goes first
    if (!fallback || rank(puzzle.goal) > rank(fallback.goal)) fallback = puzzle;
  }
  return fallback;
}
