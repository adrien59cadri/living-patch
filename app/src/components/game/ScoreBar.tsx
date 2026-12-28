import { goalsNow } from '../../lib/chapters';
import { WATER } from '../../lib/water';
import { GROWTH } from '../../lib/growth';
import { LIGHT } from '../../lib/light';
import { standsAtNow, STANDS_AFTER, weedDue, nextArrival, setbackOf, TURNS, isOver, starsFor } from '../../lib/game';
import type { Board, GameState, Goal } from '../../lib/game';

export interface Gain { points: number; label: string | null; key: number }

export function Stars({ earned, animate = false, className = '' }: { earned: number; animate?: boolean; className?: string }) {
  return (
    <span role="img" aria-label={`${earned} of 3 stars`} className={className}>
      {[1, 2, 3].map(n => (
        <span
          key={n}
          aria-hidden="true"
          className={`inline-block ${n <= earned ? 'text-amber-500' : 'text-stone-300'} ${animate && n <= earned ? 'patch-pop' : ''}`}
          style={animate ? { animationDelay: `${n * 0.35}s` } : undefined}
        >
          ★
        </span>
      ))}
    </span>
  );
}

interface Props { board: Board; state: GameState; goal: Goal | null; total: number; best: number; gain: Gain | null }

/** Turns, score and stars. Stays in view while the page scrolls. */
export function ScoreBar({ board, state, goal, total, best, gain }: Props) {
  const next = goal?.stars.find(needed => needed > total);
  const full = goal ? goal.stars[goal.stars.length - 1] : 0;
  // A long game shows the turns just played and those ahead
  const from = state.long ? Math.max(0, state.turn - 3) : 0;
  const { setback, strikes } = setbackOf(board, state);
  const standsAt = standsAtNow(board, state);
  const goals = isOver(state) ? [] : goalsNow(board, state);
  const land = state.water !== undefined ? WATER[state.water] : state.woody !== undefined ? GROWTH[state.woody] : state.light !== undefined ? LIGHT[state.light] : board.setting;
  return (
    <div className="sticky top-[49px] z-[9] -mx-4 border-b border-stone-200 bg-stone-50 px-4 py-2">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-stone-800">{isOver(state) ? (state.long ? `Chapter ${state.long.chapter ?? 1} complete` : 'Finished') : `${state.long?.chapter ? `Chapter ${state.long.chapter} · ` : state.long?.wentOn ? 'Chapter 2 · ' : ''}Turn ${state.turn + 1}${state.long ? '' : ` of ${TURNS}`}`}<span className="font-normal text-stone-600"> · {land.icon} {land.name}</span></p>
          <div aria-hidden="true" className="mt-1 flex items-center gap-1">
            {Array.from({ length: TURNS }, (_, n) => {
              const i = from + n;
              const invader = board.invaders.find(v => (v.pest || !state.long?.retreat || i < state.long.retreat.started) && nextArrival(v, i) === i + 1)
                ?? (state.long?.retreat && i >= state.long.retreat.started ? weedDue(board, state, i) : undefined);
              const event = i + 1 === strikes ? setback.icon : invader ? (invader.pest ? '🐛' : '🌿') : null;
              const done = i < state.turn;
              return event
                ? <span key={i} className={`text-xs leading-none ${done ? 'opacity-40' : ''}`}>{event}</span>
                : <span key={i} className={`h-2 w-2 rounded-full ${done ? 'bg-emerald-600' : i === state.turn ? 'bg-white ring-2 ring-emerald-600' : 'bg-stone-300'}`} />;
            })}
          </div>
        </div>
        <div className="relative text-right">
          <p className="text-sm text-stone-700">
            {goal && <Stars earned={starsFor(goal, total)} className="mr-2 text-base" />}
            <strong key={total} className="patch-bump inline-block text-2xl leading-none text-stone-900">{total}</strong> points
          </p>
          <p className="text-xs text-stone-600">{state.long ? `✨ ${state.long.wishes} wish${state.long.wishes === 1 ? '' : 'es'} · record ${best}` : `${next ? `next star at ${next}` : 'all stars earned'} · best ${best}`}</p>
          {gain && gain.points !== 0 && (
            <span
              key={gain.key}
              aria-hidden="true"
              className={`patch-float pointer-events-none absolute right-0 top-full mt-1 whitespace-nowrap rounded-full px-3 py-1 font-bold text-white shadow ${
                gain.points < 0 ? 'bg-red-700 text-sm' : gain.label ? 'bg-amber-700 text-lg' : 'bg-emerald-700 text-sm'
              }`}
            >
              {gain.points > 0 ? `+${gain.points}` : `−${-gain.points}`}{gain.label && ` ${gain.label}`}
            </span>
          )}
        </div>
      </div>
      {goal && <div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-200">
        <div className="h-full rounded-full bg-amber-500 motion-safe:transition-[width] duration-500" style={{ width: `${Math.min(100, (total / full) * 100)}%` }} />
      </div>}
      {goals.length > 0 && <p className="mt-0.5 text-xs text-stone-600">Goals met: {goals.filter(g => g.met).length} of {goals.length}</p>}
      {standsAt !== undefined && !state.long?.stood && (
        <div className="mt-1.5">
          <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-stone-200">
            <div className="h-full rounded-full bg-emerald-600 motion-safe:transition-[width] duration-500" style={{ width: `${Math.min(100, (state.patch.length / standsAt) * 100)}%` }} />
          </div>
          <p className="mt-0.5 text-xs text-stone-600">
            {state.patch.length < standsAt
              ? `Chapter 1: ${state.patch.length} of ${standsAt} species`
              : `Chapter 1: ${Math.min(STANDS_AFTER, state.turn - state.long!.lastLoss)} of ${STANDS_AFTER} turns without a loss`}
          </p>
        </div>
      )}
    </div>
  );
}
