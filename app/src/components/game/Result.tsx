import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { nameOf } from '../../lib/ground';
import { starsFor } from '../../lib/puzzle';
import { scoreOf } from '../../lib/score';
import type { Board, GameState, Goal } from '../../lib/board';
import { couldHaveBeen, tipFor } from '../../lib/points';
import type { MoveRecord } from '../../lib/points';
import { CopyLog } from './CopyLog';
import { ScoreTable, TurnList } from './Points';
import { Stars } from './ScoreBar';

interface Props {
  board: Board;
  state: GameState;
  goal: Goal;
  moves: MoveRecord[];
  /** The log with everything needed to play this game again */
  details: () => string;
  short: () => string;
  best: number;
  /** True when the last move was just played, rather than restored after a refresh */
  justFinished: boolean;
  onAgain: () => void;
}

export function Result({ board, state, goal, moves, details, short, best, justFinished, onAgain }: Props) {
  const [copied, setCopied] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const score = scoreOf(board, state.patch, state);
  const stars = starsFor(goal, score.total);
  const next = goal.stars.find(needed => needed > score.total);

  useEffect(() => {
    if (!justFinished) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  }, [justFinished]);

  const text = `Build a Patch ${board.seed}: ${score.total} points ${'⭐'.repeat(stars)}\n🌿 ${score.species} species  🔗 ${score.links} links${score.held ? `  ${board.setback.icon} my patch held` : ''}${state.wished ? board.dailyGoal ? '  ✨ daily goal met' : '  ✨ wish came true' : ''}`;
  const share = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Copied. Paste it anywhere.');
    } catch {
      setCopied(text);
    }
  };

  return (
    <section aria-label="Result" className="rounded-xl border border-stone-300 bg-white p-4 space-y-3">
      <div className="text-center">
        <Stars earned={stars} animate={justFinished} className="text-5xl leading-none" />
        <h2 ref={heading} tabIndex={-1} className="mt-1 text-2xl font-bold text-stone-900 outline-none">{score.total} points</h2>
        <p className="text-sm text-stone-700">
          {next ? `${next - score.total} more for the next star. ` : 'Every star earned. '}
          Your best for this patch: {best}.
        </p>
      </div>
      <div className="mx-auto max-w-sm space-y-2">
        <ScoreTable board={board} state={state} goal={goal} />
        {score.total < goal.best && <p className="text-sm text-stone-800">{couldHaveBeen(board, goal)}</p>}
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-stone-800"><strong>Next time:</strong> {tipFor(board, state, goal)}</p>
        <details className="text-sm text-stone-700">
          <summary className="cursor-pointer font-medium text-emerald-700">Game log: every turn</summary>
          <div className="mt-2 space-y-4"><CopyLog board={board} moves={moves} details={details} short={short} /><TurnList moves={moves} /></div>
        </details>
        <p className="text-xs text-stone-600">The best game is the strongest the computer found. It could see every card to come, so you don't have to match it.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={share} className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800">
          Copy result
        </button>
        <button onClick={onAgain} className="rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-800 hover:bg-stone-50">
          Try this patch again
        </button>
      </div>
      {copied && <p role="status" className="text-center text-sm text-stone-700 whitespace-pre-line">{copied}</p>}
      {state.patch.length > 0 && (
        <>
          <h3 className="pt-2 text-sm font-semibold text-stone-800">Read about what you brought in</h3>
          <p className="text-sm">
            {state.patch.map((id, i) => (
              <span key={id}>
                {i > 0 && ', '}
                <Link to={`/species/${id}`} className="text-emerald-700 underline">{nameOf(board, id)}</Link>
              </span>
            ))}
          </p>
        </>
      )}
    </section>
  );
}
