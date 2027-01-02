import type { Board, Move } from '../../src/lib/board';
import { isOver } from '../../src/lib/ground';
import { canDo, priceOf } from '../../src/lib/prices';
import { seededRandom } from '../../src/lib/random';
import { dealOf } from '../../src/lib/level';
import { makeMove, stateAt, timelineOf } from '../../src/lib/timeline';
import { choose, end } from './bot';

export type PondPolicy = 'both' | 'buffer' | 'source' | 'skim' | 'noAccess' | 'noSkim';
export function pondPlayer(board: Board, policy: PondPolicy = 'both') {
  const random = seededRandom(dealOf(board.seed));
  let line = timelineOf(board, [])!;
  for (let i = 0; i < 500; i++) {
    const state = stateAt(line);
    if (isOver(state)) {
      if (state.long!.chapter === 2) break;
      line = makeMove(board, line, { type: 'goOn' })!;
      continue;
    }
    if (state.turn >= 60) break;
    const priorities: Move[] = [];
    if (state.volunteers < 2) priorities.push({ type: 'volunteer' });
    if (policy !== 'buffer' && policy !== 'skim') priorities.push({ type: 'runoff_cut' });
    if (policy !== 'noAccess') priorities.push({ type: 'landing' });
    if (policy === 'skim' || (policy === 'both' && state.fishing!.algae >= 3)) priorities.push({ type: 'skim' });
    const work = priorities.find(move => priceOf(board, state, move) !== null);
    const move = work ? canDo(board, state, work) ? work : end
      : policy === 'source' || policy === 'skim' ? end : choose(board, state, 'care', random);
    line = makeMove(board, line, move)!;
  }
  return line;
}
