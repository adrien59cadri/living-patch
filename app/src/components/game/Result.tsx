import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HELD_BONUS, THREATENED_BONUS, nameOf, scoreOf, starsFor } from '../../lib/game';
import type { Board, GameState, Goal } from '../../lib/game';
import { Stars } from './ScoreBar';

interface Props {
  board: Board;
  state: GameState;
  goal: Goal;
  best: number;
  /** True when the last move was just played, rather than restored after a refresh */
  justFinished: boolean;
  onAgain: () => void;
}

export function Result({ board, state, goal, best, justFinished, onAgain }: Props) {
  const [copied, setCopied] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const score = scoreOf(board, state.patch, state.held);
  const stars = starsFor(goal, score.total);
  const next = goal.stars.find(needed => needed > score.total);

  useEffect(() => {
    if (!justFinished) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  }, [justFinished]);

  const text = `Build a Patch ${board.seed}: ${score.total} points ${'⭐'.repeat(stars)}\n🌿 ${score.species} species  🔗 ${score.links} links${score.held ? `  ${board.setback.icon} my patch held` : ''}`;
  const share = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Copied. Paste it anywhere.');
    } catch {
      setCopied(text);
    }
  };
  const rows: [string, number][] = [
    ['Food chains', score.chain],
    [`${score.links} links`, score.links],
    [`${score.threatened} threatened species`, score.threatened * THREATENED_BONUS],
    [`${board.setback.name}: ${score.held ? 'your patch held' : state.isProtected ? 'stopped, so no bonus' : 'no bonus'}`, score.held ? HELD_BONUS : 0],
  ];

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
      <dl className="mx-auto max-w-xs text-sm text-stone-700">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-stone-100 py-1">
            <dt>{label}</dt>
            <dd className="font-medium text-stone-900">{value}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 py-1">
          <dt>Best the computer found</dt>
          <dd className="font-medium text-stone-900">{goal.best}</dd>
        </div>
      </dl>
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
