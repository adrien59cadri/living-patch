import { canLive, costOf, countOf, incomeOf, nameOf, setbackOf, totalOf, wishOf } from './game';
import type { Board, GameState, Move } from './game';
import type { Mode } from './gameStorage';
import { logOf, movesOf } from './points';

/** All it takes to play a game again exactly: a game has no luck beyond its seed. */
export interface GameCode { place: string; mode: Mode; seed: string; rules?: number; moves: Move[] }

const MARK = 'Replay code: ';

/** Moves as short words, such as "add plant_white-oak" */
const encode = ({ moves, ...rest }: GameCode) => JSON.stringify({ ...rest, moves: moves.map(m => ('id' in m ? `${m.type} ${m.id}` : m.type)) });

/** Reads the game back from a pasted log. Null when it has no replay code. */
export function codeIn(log: string): GameCode | null {
  const line = log.split('\n').find(l => l.startsWith(MARK));
  if (!line) return null;
  const { moves, ...rest } = JSON.parse(line.slice(MARK.length)) as Omit<GameCode, 'moves'> & { moves: string[] };
  return { ...rest, moves: moves.map(m => { const [type, id] = m.split(' '); return (id ? { type, id } : { type }) as Move; }) };
}

/** The whole game in little text, for a report. The first line is to check that playing it again ends the same way */
export const shortLogOf = (board: Board, state: GameState, code: GameCode): string =>
  `Build a Patch ${board.seed}, ${board.setting.id}: turn ${state.turn + 1}, ${state.patch.length} species, ${totalOf(board, state)} points\n${MARK}${encode(code)}`;

/** Every turn, how things stand, what is on offer, and the code to play it again. For finding out what went wrong. */
export function debugLogOf(board: Board, state: GameState, code: GameCode): string {
  const { setback, strikes } = setbackOf(board, state);
  const wish = wishOf(board, state);
  const list = (ids: string[]) => ids.join(', ') || 'none';
  const lost = [...new Set(state.lost.map(l => l.id))].filter(id => !state.patch.includes(id));
  const where = (id: string) => (state.row.includes(id) ? 'on offer' : state.deck.includes(id) ? `${state.deck.indexOf(id) + 1} in the pile` : 'gone for good');
  return [
    logOf(board, movesOf(board, code.moves)),
    '',
    `Now: turn ${state.turn + 1}, effort ${state.effort} (+${incomeOf(board, state)} a turn), ${state.herd} deer, ${state.patch.length} species, ${state.deck.length} cards in the pile${state.water === undefined ? '' : `, water ${state.water} of 3`}`,
    `Next setback: ${setback.name}, turn ${strikes}${state.isProtected ? ', protected' : ''}`,
    `Invaders: ${list(Object.entries(state.cover).map(([id, n]) => `${nameOf(board, id)} ${n}`))}`,
    ...(wish ? [`Wish: ${wish.text}, ${wish.progress}`] : []),
    `On offer: ${list(state.row.map(id => `${nameOf(board, id)} (${canLive(board, state, id) ? `costs ${costOf(board, state, id).total}` : 'cannot live here yet'})`))}`,
    `Lost and not back: ${list(lost.map(id => `${nameOf(board, id)} (${where(id)})`))}`,
    `Patch: ${list(state.patch.map(id => `${nameOf(board, id)} ${countOf(board, state, id)}`))}`,
    '',
    MARK + encode(code),
  ].join('\n');
}
