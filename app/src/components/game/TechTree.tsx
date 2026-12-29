import { useState } from 'react';
import { CORRIDOR_COST, OPEN_COST, SHARE_COST } from '../../lib/numbers';
import { LEARN_SHORT, TREE, learnText } from '../../lib/tree';
import type { LearnId, WorldMove } from '../../lib/tree';

const PRICE: Record<WorldMove, number> = { share: SHARE_COST, open: OPEN_COST, corridor: CORRIDOR_COST };
type Status = 'done' | 'open' | 'locked';
const LOOK: Record<Status, string> = {
  done: 'border-emerald-700 bg-emerald-200',
  open: 'border-emerald-700 bg-white',
  locked: 'border-dashed border-stone-400 bg-stone-100',
};
const SAYS: Record<Status, string> = { done: 'done', open: 'you can do this', locked: 'locked' };

interface Props {
  learned: LearnId[];
  /** What the player has done for the map */
  done: Record<WorldMove, boolean>;
  /** Where each can be done, in words. Not every place has a stream or a road to open */
  where: Record<WorldMove, string>;
}

/** What to learn in a patch, and what it lets the player do for the whole map. Drawn as a tree, read from top to bottom */
export function TechTree({ learned, done, where }: Props) {
  const [picked, setPicked] = useState<LearnId | WorldMove | null>(null);
  const node = (id: LearnId | WorldMove, icon: string, name: string, status: Status) => (
    <button
      onClick={() => setPicked(picked === id ? null : id)}
      aria-expanded={picked === id}
      aria-label={`${name}: ${SAYS[status]}`}
      className="flex w-full flex-col items-center px-0.5 text-center"
    >
      <span aria-hidden="true" className={`relative flex h-12 w-12 items-center justify-center rounded-full border-[3px] text-xl ${LOOK[status]} ${picked === id ? 'ring-2 ring-stone-900 ring-offset-2' : ''}`}>
        <span className={status === 'locked' ? 'opacity-50 grayscale' : ''}>{icon}</span>
        {status !== 'open' && <span className="absolute -bottom-1.5 -right-1.5 text-sm">{status === 'done' ? '✅' : '🔒'}</span>}
      </span>
      <span className="mt-1.5 text-xs font-medium leading-tight text-stone-900">{name}</span>
    </button>
  );
  const branch = TREE.find(b => b.move === picked);
  const lesson = branch ? undefined : TREE.flatMap(b => b.first).find(id => id === picked);
  return (
    <section aria-label="Tech tree" className="rounded-lg border border-stone-200 bg-white p-4">
      <h2 className="text-lg font-semibold text-stone-900">🌳 Tech tree, for the whole map</h2>
      <p className="mt-1">Learn something in one patch, and it helps all of them. It stays learned. Tap a circle to see how.</p>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {TREE.map(({ name, first, move, icon, short }) => {
          const isOpen = first.every(id => learned.includes(id));
          return (
            <li key={name} className="flex flex-col items-center">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-600">{name}</h3>
              {first.map(id => (
                <div key={id} className="flex w-full flex-col items-center">
                  {node(id, LEARN_SHORT[id].icon, LEARN_SHORT[id].name, learned.includes(id) ? 'done' : 'open')}
                  <span aria-hidden="true" className={`my-1 h-5 w-1 rounded ${learned.includes(id) ? 'bg-emerald-700' : 'bg-stone-300'}`} />
                </div>
              ))}
              {/* The last step of every branch stands on one line */}
              <span aria-hidden="true" className={`mb-1 w-1 flex-1 rounded ${isOpen ? 'bg-emerald-700' : 'bg-stone-300'}`} />
              {node(move, icon, short, done[move] ? 'done' : isOpen ? 'open' : 'locked')}
            </li>
          );
        })}
      </ul>
      <div aria-live="polite">
        {lesson && <p className="mt-3 rounded-lg bg-stone-100 p-3"><strong>{LEARN_SHORT[lesson].name}{learned.includes(lesson) ? ', learned' : ''}.</strong> {learnText(lesson)}.</p>}
        {branch && (
          <div className="mt-3 rounded-lg bg-stone-100 p-3">
            <p><strong>{branch.then} · {PRICE[branch.move]} effort.</strong> {branch.gives}</p>
            <p className="mt-1">{where[branch.move]}</p>
          </div>
        )}
      </div>
    </section>
  );
}
