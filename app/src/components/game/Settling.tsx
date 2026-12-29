import { useState } from 'react';
import { nameOf } from '../../lib/ground';
import type { Board, GameState } from '../../lib/board';
import { settlingOf, youngSince, youngWords } from '../../lib/settling';
import { Photo } from './Photo';
import { TightName } from './TightName';

/** How many are shown at first */
const A_FEW = 4;

/** Where animals come by themselves: how many are at each step, and who is here but raises no young */
export function Settling({ board, state, before, onRead }: { board: Board; state: GameState; before?: GameState; onRead: (id: string) => void }) {
  const [showsAll, setShowsAll] = useState(false);
  if (!board.animalsCome) return null;
  const { ready, here, breeding } = settlingOf(board, state);
  if (here.length + breeding.length === 0) return null;
  const born = before ? youngSince(board, before, state) : [];
  return (
    <section aria-label="Settling in" className="rounded-lg border border-stone-200 bg-white p-2">
      <h2 className="text-sm font-semibold text-stone-800">Settling in <span className="font-normal text-stone-600">· a home, then animals, then young</span></h2>
      <ol className="mt-1 grid grid-cols-3 gap-1 text-center text-xs leading-4 text-stone-700">
        {([['🏡', ready.length, 'ready'], ['🐾', here.length, 'here'], ['🐣', breeding.length, 'breeding']] as const).map(([icon, count, name]) => (
          <li key={name} className="rounded-md bg-stone-100 px-1 py-1"><span aria-hidden="true">{icon} </span><strong className="text-sm text-stone-900">{count}</strong> {name}</li>
        ))}
      </ol>
      {born.length > 0 && <p role="status" className="mt-1 text-xs font-medium text-emerald-800">🐣 New young: {born.map(id => nameOf(board, id)).join(', ')}</p>}
      {here.length > 0 && (
        <ul aria-label="Here, no young" className="mt-1 grid grid-cols-2 gap-1">
          {(showsAll ? here : here.slice(0, A_FEW)).map(id => (
            <li key={id}>
              <button onClick={() => onRead(id)} aria-haspopup="dialog" className="flex h-full w-full items-center gap-1.5 rounded-lg border border-stone-200 p-1 text-left text-xs leading-4">
                <Photo board={board} id={id} className="h-9 w-9 shrink-0 rounded-full text-base" />
                <span className="min-w-0">
                  <span className="block font-medium text-stone-900 [overflow-wrap:anywhere]"><TightName name={nameOf(board, id)} /></span>
                  <span className="block text-stone-600">{youngWords(board, state, id)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {here.length > A_FEW && <button onClick={() => setShowsAll(!showsAll)} aria-expanded={showsAll} className="mt-1 py-1 text-xs font-medium text-emerald-700 underline">{showsAll ? 'Show fewer' : `Show ${here.length - A_FEW} more`}</button>}
    </section>
  );
}
