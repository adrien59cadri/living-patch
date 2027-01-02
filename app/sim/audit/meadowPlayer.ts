import type { Board, Move } from '../../src/lib/board';
import { isOver } from '../../src/lib/ground';
import { canDo } from '../../src/lib/prices';
import { seededRandom } from '../../src/lib/random';
import { makeMove, stateAt, timelineOf } from '../../src/lib/timeline';
import { choose, end } from './bot';

/** Save for a cut before buying cards. After one rotation optionally save for the crew. */
export function meadowPlayer(board: Board, seed: string, auto: boolean, support: 'none' | 'hunt' | 'both' = 'none') {
  const without: Move['type'][] = ['mow', 'mow_part', 'mow_plan'];
  if (support !== 'both') without.push('crew');
  if (support === 'none') without.push('hunt');
  const random = seededRandom(seed);
  let line = timelineOf(board, [])!;
  for (let i = 0; i < 500; i++) {
    const state = stateAt(line);
    if (isOver(state)) {
      if (state.long!.chapter === 2) break;
      line = makeMove(board, line, { type: 'goOn' })!;
      continue;
    }
    if (state.turn >= 60) break;
    const plan = { type: 'mow_plan' } as const;
    const cut = { type: 'mow_part' } as const;
    const move = auto && canDo(board, state, plan) ? plan
      : state.turn >= 6 && state.turn % 2 === 0 && canDo(board, state, cut) ? cut
      : auto && state.long!.chapter === 2 && !state.long!.hasMowing ? end
      : choose(board, !state.long?.hasMowing && state.turn >= 5 ? { ...state, effort: Math.max(0, state.effort - 4) } : state, 'care', random, { volunteersFrom: 0, hunt: true, cull: 'unhunted', without });
    line = makeMove(board, line, move.type === 'end' ? end : move)!;
  }
  return line;
}
