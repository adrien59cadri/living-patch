import { useState } from 'react';
import { themes, themeOf, topicPath } from '../../lib/fieldGuide';
import { Link, useLocation } from 'react-router-dom';
import { goalsNow } from '../../lib/chapters';
import { finishSummary } from '../../lib/finishSummary';
import type { Board, GameState } from '../../lib/board';

/** What the chapter asks for, always in view, and what each goal means once tapped */
export function ChapterGoals({ board, state }: { board: Board; state: GameState }) {
  const [open, setOpen] = useState(false);
  const { pathname, search } = useLocation();
  const goals = goalsNow(board, state);
  const number = state.long?.chapter;
  if (!board.chapters || !number || goals.length === 0) return null;
  const chapter = board.chapters[number - 1];
  const next = board.chapters[number];
  return (
    <section aria-label="Goals of this chapter" className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm text-stone-800">
      {(!board.campaignTools || board.dryCreek) && <p className="mb-2 text-stone-700">{board.dryCreek
        ? 'Finish with four beavers, marsh or pond, and four kinds that need water.'
        : finishSummary(board.setting.id, board.rules ?? 0, !!board.settlement)}</p>}
      <h2 className="font-semibold text-stone-900"><span aria-hidden="true">{chapter.icon}</span> Chapter {number}: {chapter.name}</h2>
      <p className="text-xs text-stone-600">{chapter.job}</p>
      <ul className="mt-1.5 space-y-1">
        {goals.map((goal, i) => {
          const kind = chapter.goals[i].kind;
          const theme = themeOf(kind);
          return (
            <li key={goal.text}>
              <div className="flex items-baseline gap-2">
                <span role="img" aria-label={goal.met ? 'Met' : 'Not met yet'} className={goal.met ? 'text-emerald-700' : 'text-stone-500'}>{goal.met ? '☑' : '☐'}</span>
                <span className={`flex-1 ${goal.met ? 'text-stone-600' : 'font-medium'}`}>{goal.text}</span>
                <span className="max-w-[45%] shrink-0 text-right text-xs text-stone-600">{goal.progress}</span>
              </div>
              <p className="pl-6 text-xs">
                <Link to={topicPath(theme)} state={{ text: goal.text, help: goal.help, from: pathname + search }} className="inline-block py-1 font-medium text-emerald-700 underline">
                  Field guide: {kind === 'bank_mix' ? 'roots and the bank' : themes[theme]}
                </Link>
              </p>
            </li>
          );
        })}
      </ul>
      {open && <p className="mt-1.5 text-xs text-stone-700">All of them have to be met at the end of the same turn. {!!next?.brings.length && `${next.brings.length} species and more to do wait after that.`}</p>}
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="mt-1 py-1 text-xs font-medium text-emerald-700 underline">{open ? 'Less' : 'What do these mean?'}</button>
    </section>
  );
}
