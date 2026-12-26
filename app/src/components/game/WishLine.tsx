import { LONG_WISH_EFFORT, WISH_BONUS, isOver, wishOf } from '../../lib/game';
import type { Board, GameState } from '../../lib/game';

/** The wish of this patch, and how it is going. Tapping a wished-for species opens its details. */
export function WishLine({ board, state, onRead }: { board: Board; state: GameState; onRead: (id: string) => void }) {
  const wish = wishOf(board, state);
  const about = state.long?.wish ?? board.wish;
  if (!wish || !about) return null;
  const look = `flex w-full items-baseline gap-2 rounded-lg border px-3 py-1.5 text-left text-xs leading-4 ${
    wish.met ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-amber-300 bg-amber-50 text-stone-800'
  }`;
  const words = (
    <>
      <span aria-hidden="true">✨</span>
      <span className="flex-1"><strong>Wish: {wish.text}</strong> · {state.long ? `+${LONG_WISH_EFFORT} effort` : `+${WISH_BONUS} ${isOver(state) ? '' : 'at the end'}`}</span>
      <span className="shrink-0">{wish.met && <span aria-hidden="true">✓ </span>}{wish.progress}</span>
    </>
  );
  const id = about.kind === 'bring' ? about.id : null;
  return id
    ? <button aria-haspopup="dialog" onClick={() => onRead(id)} className={look}>{words}</button>
    : <p className={look}>{words}</p>;
}
