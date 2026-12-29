import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LESSONS } from '../../lib/lessons';
import type { LessonId } from '../../lib/lessons';
import { realTopic } from '../../lib/realLife';
import type { Species } from '../../types';
import { getCommonName } from '../../lib/labels';

interface Props {
  lesson: LessonId;
  /** The species it is about, when there is one */
  species?: Species;
  /** Shows the title instead of only the icon */
  labelled?: boolean;
  gameFirst?: boolean;
  gameText?: string;
  /** Shown under the game's rule */
  children?: ReactNode;
}

/** A quiet icon that opens what is real behind this part of the game, and what is made up. */
export function LearnMore({ lesson, species, labelled = false, gameFirst, gameText, children }: Props) {
  const [open, setOpen] = useState(false);
  const { title } = LESSONS[lesson];
  const name = species && getCommonName(species.common_name);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={labelled ? undefined : `Learn more: ${name ?? title}`}
        className={labelled
          ? 'py-1 text-left text-emerald-700 underline'
          : '-my-1.5 -mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-600 hover:bg-stone-100 hover:text-emerald-800'}
      >
        {labelled ? title : (
          <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current" strokeWidth={1.3} strokeLinecap="round">
            <circle cx="8" cy="8" r="6.6" />
            <path d="M8 7.4v3.8M8 4.9v.1" strokeWidth={1.7} />
          </svg>
        )}
      </button>
      {open && <LessonSheet gameText={gameText} gameFirst={gameFirst} lesson={lesson} species={species} onClose={() => setOpen(false)}>{children}</LessonSheet>}
    </>
  );
}

function LessonSheet({ lesson, species, onClose, children, gameFirst, gameText }: { gameText?: string; gameFirst?: boolean; lesson: LessonId; species?: Species; onClose: () => void; children?: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { icon, title, real, game, sources } = LESSONS[lesson];

  // The browser keeps focus inside, closes on Escape, and gives focus back afterwards
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    if (gameFirst) el?.querySelector('h2')?.focus();
    return () => el?.close();
  }, [gameFirst]);

  const rules = <>
    <h3 className="font-semibold text-stone-900">In the game</h3>
    <p>{gameText ?? game}</p>
    {children}
  </>;
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}
      className="mx-auto mb-0 mt-auto max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-0 text-left text-sm font-normal leading-6 text-stone-800 backdrop:bg-black/50 sm:my-auto sm:rounded-2xl"
    >
      <div className="space-y-3 p-4">
        <h2 tabIndex={gameFirst ? -1 : undefined} className="text-xl font-bold text-stone-900"><span aria-hidden="true">{icon}</span> {title}</h2>
        {species && (
          <div className="rounded-lg bg-stone-100 p-3">
            <h3 className="font-semibold text-stone-900">{getCommonName(species.common_name)}</h3>
            <p>{species.functional_description}</p>
            <Link to={`/species/${species.id}`} className="text-emerald-700 underline">Open the full page</Link>
          </div>
        )}
        {gameFirst && rules}
        <h3 className="font-semibold text-stone-900">In real life</h3>
        <ul className="list-disc space-y-1.5 pl-5">{real.map(fact => <li key={fact}>{fact}</li>)}</ul>
        {!gameFirst && rules}
        {sources.length > 0 && (
          <p className="text-xs leading-5 text-stone-600">
            Sources: {sources.map(({ title: name, url }, i) => (
              <span key={url}>{i > 0 && ', '}<a href={url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">{name}</a></span>
            ))}
          </p>
        )}
        <p><Link to={realTopic(lesson)} className="inline-block py-1 text-emerald-700 underline">🌍 More about the real world</Link></p>
        <button onClick={() => dialog.current?.close()} className="w-full rounded-lg border border-stone-300 py-2.5 font-medium hover:bg-stone-50">
          Back to the game
        </button>
      </div>
    </dialog>
  );
}
