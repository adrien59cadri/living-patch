import { useState } from 'react';
import { isOver, nameOf } from '../../lib/ground';
import { LONG_WISH_EFFORT, NEW_WISH_COST, THRIVING_AT, WISH_BONUS } from '../../lib/numbers';
import { canDo, priceOf } from '../../lib/prices';
import { wishOf } from '../../lib/score';
import type { Board, GameState } from '../../lib/board';
import { ACTION_STYLE } from './actionStyle';
import { wishHelp } from '../../lib/wishes';

/** The wish of this patch, and how it is going. Tapping it says what a wish is, and what counts for this one. */
export function WishLine({ board, state, onRead, onSwap }: { board: Board; state: GameState; onRead: (id: string) => void; onSwap?: () => void }) {
  const [open, setOpen] = useState(false);
  const wish = wishOf(board, state);
  const about = state.long?.wish ?? board.wish;
  if (board.dailyGoal && wish) return (
    <div className="rounded-lg border border-sky-300 bg-sky-50 px-3 py-2 text-sm text-sky-950">
      <strong>Daily goal · {wish.text}</strong>
      <p className="text-xs">{wish.progress} · {isOver(state) ? (wish.met ? 'Goal met' : 'Goal missed') : `+${WISH_BONUS} at the end`}</p>
    </div>
  );
  if (!wish || !about) return null;
  return (
    <div className={`rounded-lg border text-xs leading-4 ${wish.met ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-amber-300 bg-amber-50 text-stone-800'}`}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-baseline gap-2 px-3 py-1.5 text-left">
        <span aria-hidden="true">✨</span>
        <span className="flex-1"><strong>Wish: {wish.text}</strong> · {state.long ? `+${LONG_WISH_EFFORT} effort` : `+${WISH_BONUS} ${isOver(state) ? '' : 'at the end'}`}</span>
        <span className="shrink-0">{wish.met && <span aria-hidden="true">✓ </span>}{wish.progress} <span aria-hidden="true">{open ? '▴' : '▾'}</span></span>
      </button>
      {open && (
        <div className="space-y-1 px-3 pb-2">
          <p>{wishHelp(about, THRIVING_AT)}</p>
          <p>
            {state.long
              ? `Wishes are extra goals. Each brings ${LONG_WISH_EFFORT} effort, then a new one appears. There is no time limit, and nothing is lost if you ignore it.`
              : `A wish is an extra goal, worth ${WISH_BONUS} points if it is true at the end.`}
          </p>
          {onSwap && priceOf(board, state, { type: 'wish' }) !== null && (
            <button onClick={onSwap} disabled={!canDo(board, state, { type: 'wish' })} className={`${ACTION_STYLE} mr-3 px-3 py-1.5`}>Another wish · {NEW_WISH_COST}</button>
          )}
          {about.kind === 'bring' && (
            <button aria-haspopup="dialog" onClick={() => onRead(about.id)} className="py-1 font-medium text-emerald-800 underline">About {nameOf(board, about.id)}</button>
          )}
        </div>
      )}
    </div>
  );
}
