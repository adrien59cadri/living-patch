/** What a copied game does when it is played again. For finding out what went wrong: see docs/simulation.md */
import { play, startGame } from '../src/lib/game';
import { nameOf } from '../src/lib/ground';
import { canDo, priceOf } from '../src/lib/prices';
import { totalOf } from '../src/lib/score';
import type { Board, GameState, Move } from '../src/lib/board';
import { shortCodeIn } from '../src/lib/debugLog';
import { causesOf } from '../src/lib/lossCauses';
import { replayGame } from '../src/lib/replayGame';
import { timelineOf } from '../src/lib/timeline';
import type { Timeline } from '../src/lib/timeline';

/** A long game is shown from here back, unless all of it is asked for */
const ROWS = 20;

const said = (board: Board, move: Move) => ('id' in move ? `${move.type} ${board.speciesById.has(move.id) ? nameOf(board, move.id) : move.id}` : move.type);

const position = (board: Board, state: GameState) => `turn ${state.turn + 1}, ${state.patch.length} species, ${totalOf(board, state)} points`;

function table(board: Board, { moves, states }: Timeline, all: boolean): string[] {
  const rows = moves.map((move, i) => {
    const s = states[i + 1];
    const weeds = Object.entries(s.cover).filter(([, n]) => n > 0).map(([id, n]) => `${nameOf(board, id)} ${n}`).join(', ') || 'none';
    return `| ${said(board, move)} | ${s.turn + 1} | ${s.effort} | ${s.patch.length} | ${weeds} | ${totalOf(board, s)} |`;
  });
  const hidden = all ? 0 : Math.max(0, rows.length - ROWS);
  return ['| After move | Turn | Effort | Species | Invaders | Score |', '|---|---:|---:|---:|---|---:|',
    ...(hidden > 0 ? [`| … ${hidden} earlier moves, shown with --all | | | | | |`] : []), ...rows.slice(hidden)];
}

/** Why the game refuses a move at this point */
function refusal(board: Board, state: GameState, move: Move | null, words: string, at: number): string[] {
  const price = move && priceOf(board, state, move);
  return [
    `Move ${at + 1} is not possible: ${words}, on turn ${state.turn + 1}.`,
    `${move ? `Price: ${price ?? 'none, there is nothing for it to do now'}. ` : ''}Effort: ${state.effort}.`,
    `On offer: ${state.row.map(id => `${nameOf(board, id)} (${priceOf(board, state, { type: 'add', id }) ?? 'cannot live here yet'})`).join(', ') || 'nothing'}.`,
  ];
}

/** A short code can name a card that was not there. Then the code can be read up to that move, and no further */
function readable(board: Board, log: string): { moves: Move[]; next: string } | null {
  const line = log.split('\n').find(l => l.startsWith('Short code: '));
  const parts = line?.trim().split('/');
  const words = parts?.[4]?.match(/[a-zA-Z]\d*/g);
  if (!parts || !words) return null;
  const read = (n: number) => shortCodeIn([...parts.slice(0, 4), words.slice(0, n).join(''), ...parts.slice(5)].join('/'), () => board, 3000);
  let [low, high] = [0, words.length];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (read(middle)) low = middle; else high = middle - 1;
  }
  return low === words.length ? null : { moves: read(low)!.moves, next: words[low] };
}

export function report(input: string, data: Parameters<typeof replayGame>[1], all = false): { ok: boolean; text: string } {
  const result = replayGame(input, data);
  const board = result.line ? result.board : result.tried?.board;
  if (!board) return { ok: false, text: result.error! };
  const code = result.line ? result.code : result.tried?.code;
  const part = code ? null : readable(board, result.tried!.log);
  const moves = code?.moves ?? part?.moves;
  if (!moves) return { ok: false, text: result.error! };

  let state = startGame(board);
  const bad = moves.findIndex(move => {
    if (!canDo(board, state, move)) return true;
    const next = play(board, state, move);
    if (next === state) return true;
    state = next;
    return false;
  });
  const line = timelineOf(board, bad < 0 ? moves : moves.slice(0, bad))!;
  const check = /^Build a Patch .+: (turn \d+, \d+ species, -?\d+ points)\r?$/m.exec(input)?.[1];
  const problem = bad >= 0 ? refusal(board, state, moves[bad], said(board, moves[bad]), bad)
    : part ? refusal(board, state, null, `"${part.next}" in the code, which is not among the choices there`, moves.length)
      : check && check !== position(board, state) ? ['The check line differs.', `Then: ${check}`, `Now:  ${position(board, state)}`] : [];
  const causes = causesOf(board, line);
  return {
    ok: problem.length === 0,
    text: [
      `${board.seed}, ${board.setting.id}: ${position(board, state)}`,
      ...(problem.length > 0 ? ['', ...problem] : [check ? 'The check line matches.' : 'No check line to compare with.']),
      '', ...table(board, line, all),
      '', ...(causes.length > 0 ? [`Lost, ${causes.length}:`, ...causes.map(c => `- ${c}`)] : ['Nothing was lost.']),
    ].join('\n'),
  };
}
