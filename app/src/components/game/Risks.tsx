import { forecast, risksOf } from '../../lib/risks';
import { nameOf } from '../../lib/game';
import type { Board, GameState } from '../../lib/game';
import { LearnMore } from './LearnMore';

/** Why this species could go, and what would save it. */
export function Risks({ board, state, id }: { board: Board; state: GameState; id: string }) {
  const risks = risksOf(board, state, id);
  if (risks.length === 0) return null;
  const here = state.patch.includes(id);
  const urgent = risks[0].now;
  return (
    <section aria-label="Why it could go" className={`my-2 rounded-lg border p-2 ${urgent ? 'border-red-300 bg-red-50' : 'border-amber-300 bg-amber-50'}`}>
      <h4 className={`font-semibold ${urgent ? 'text-red-900' : 'text-stone-900'}`}>
        {urgent ? (here ? 'Goes when this turn ends' : 'Would go when this turn ends') : 'Why it could go later'}
      </h4>
      <ul className="mt-1 space-y-2">
        {risks.map(({ icon, why, save, lesson, about }) => (
          <li key={why} className="flex gap-2">
            <span aria-hidden="true">{icon}</span>
            <div className="flex-1">
              <p>{why}</p>
              {save && <p><strong>What helps:</strong> {save}</p>}
            </div>
            {lesson && <LearnMore lesson={lesson} species={about} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The warning above the cards. Opens to say what goes, why, and who leaves or goes hungry because of it. */
export function Forecast({ board, state }: { board: Board; state: GameState }) {
  const { goes, hungry } = forecast(board, state);
  if (goes.length === 0 && hungry.length === 0) return null;
  const losing = goes.reduce((sum, c) => sum + 1 + c.leaves.length, 0);
  const parts = [
    losing > 0 && (losing === 1 ? '1 species goes' : `${losing} species go`),
    hungry.length > 0 && `${hungry.length} go${hungry.length === 1 ? 'es' : ''} hungry`,
  ].filter(Boolean).join(', ');
  return (
    <details className="mb-1 text-xs text-red-900">
      <summary className="cursor-pointer py-1 font-semibold">
        If you end the turn now, {parts}: <span className="underline">why?</span>
      </summary>
      <ul className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-red-300 bg-red-50 p-2">
        {goes.map(({ id, cause, leaves }) => (
          <li key={id}>
            <p className="font-semibold">{cause}.</p>
            {leaves.length > 0 && <ul className="ml-3">{leaves.map(l => <li key={l.id}>→ {nameOf(board, l.id)} leaves: {l.why}.</li>)}</ul>}
          </li>
        ))}
        {hungry.map(({ id, why }) => <li key={id}><strong>{nameOf(board, id)} gets weaker</strong>: {why}.</li>)}
      </ul>
    </details>
  );
}
