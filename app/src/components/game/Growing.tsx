import { nameOf } from '../../lib/ground';
import type { Board, GameState } from '../../lib/board';
import { ADDS_A_TURN, GROWS_OTHER, GROWS_SHRUB, GROWS_TREE, growsIn, youngOf } from '../../lib/slow';
import { Photo } from './Photo';

/** At a slower pace: the plants on their way, and when each can feed animals */
export function Growing({ board, state, onRead }: { board: Board; state: GameState; onRead: (id: string) => void }) {
  if (!board.isSlow) return null;
  const young = youngOf(state);
  return (
    <section aria-label="Growing" className="rounded-lg border border-stone-200 bg-white p-2">
      <h2 className="text-sm font-semibold text-stone-800"><span aria-hidden="true">🌱 </span>Growing <span className="font-normal text-stone-600">· {young.length > 0 ? 'turns until animals can live on it' : 'nothing on its way'}</span></h2>
      {young.length > 0 && (
        <ul className="relative -mx-2 mt-1 flex gap-1.5 overflow-x-auto px-2">
          {young.map(id => {
            const turns = growsIn(state, id);
            return (
              <li key={id} className="shrink-0">
                <button onClick={() => onRead(id)} aria-haspopup="dialog" className="flex h-full items-center gap-1.5 rounded-lg border border-stone-200 p-1 pr-2 text-xs">
                  <Photo board={board} id={id} className="h-8 w-8 rounded-md text-base" />
                  <span className="max-w-[6.5rem] text-left font-medium leading-4 text-stone-900">{nameOf(board, id)}</span>
                  <span className="whitespace-nowrap font-semibold text-emerald-800">{turns}<span className="sr-only"> turn{turns === 1 ? '' : 's'}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <details className="mt-1 text-xs text-stone-600">
        <summary className="cursor-pointer">🐢 Slower pace (trial)</summary>
        <p className="mt-1">You can add {ADDS_A_TURN} species a turn. Wildflowers and grasses take {GROWS_OTHER} turns to grow, shrubs and vines {GROWS_SHRUB}, trees {GROWS_TREE}. Until then they don’t spread, and no animal comes for them. They count for points and goals at once.</p>
      </details>
    </section>
  );
}
