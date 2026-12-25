import { THREATENED_BONUS, canAdd, isBlocked, isThreatened, linksOf, missingFor, nameOf, scoreOf, unlockedBy } from '../../lib/game';
import type { Board, GameState } from '../../lib/game';
import { Photo } from './Photo';

const points = (n: number) => `${n} point${n === 1 ? '' : 's'}`;

function shortReason(board: Board, state: GameState, id: string): string {
  if (isBlocked(board, state, id)) return `Pull out ${nameOf(board, board.invader!.species.id)} first`;
  const [need] = missingFor(board, state, id);
  if (need) {
    const [first, ...more] = need.providers;
    return `Needs ${nameOf(board, first)}${more.length > 0 ? ` or ${more.length} other${more.length === 1 ? '' : 's'}` : ''}`;
  }
  const lets = unlockedBy(board, state, id);
  if (lets.length > 0) return `Lets in ${nameOf(board, lets[0])}${lets.length > 1 ? ` and ${lets.length - 1} more` : ''}`;
  const links = linksOf(board, state.patch, id).length;
  return links > 0 ? `${links} link${links === 1 ? '' : 's'} with your patch` : 'No links yet';
}

interface Props {
  board: Board;
  state: GameState;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onAdd: (id: string) => void;
  onSwap: () => void;
  onPull: () => void;
}

/** The species on offer. Stays at the bottom of the screen, and scrolls sideways. */
export function Hand({ board, state, selected, onSelect, onAdd, onSwap, onPull }: Props) {
  return (
    <section
      aria-label="Choose one"
      className="-mx-4 border-t border-stone-300 bg-white px-4 py-2 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] [@media(min-height:600px)]:sticky [@media(min-height:600px)]:bottom-0 z-[8]"
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-stone-800">Choose one to add</h2>
        <div className="flex items-center gap-3">
          {state.invaderPresent && (
            <button onClick={onPull} className="rounded-lg bg-red-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-800">
              Pull it out
            </button>
          )}
          <button onClick={onSwap} className="py-1.5 text-sm text-emerald-700 hover:underline">Swap all</button>
        </div>
      </div>
      <ul className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1">
        {state.row.map(id => {
          const playable = canAdd(board, state, id);
          const gain = scoreOf(board, [...state.patch, id]).total - scoreOf(board, state.patch).total;
          const name = nameOf(board, id);
          return (
            <li
              key={id}
              className={`flex w-[8.75rem] shrink-0 snap-start scroll-ml-4 flex-col rounded-lg border p-2 ${
                id === selected ? 'border-emerald-700 ring-1 ring-emerald-700' : 'border-stone-300'
              } ${playable ? 'bg-white' : 'bg-stone-100'}`}
            >
              <button onClick={() => onSelect(id === selected ? null : id)} aria-pressed={id === selected} className="flex flex-1 flex-col text-left">
                <span className="flex items-center gap-2">
                  <Photo board={board} id={id} className={`h-10 w-10 rounded-md text-xl ${playable ? '' : 'grayscale'}`} />
                  <span className="line-clamp-3 text-xs font-medium leading-4 text-stone-900">{name}</span>
                </span>
                <span className="mt-1 line-clamp-3 min-h-8 text-xs leading-4 text-stone-600">
                  {isThreatened(board.speciesById.get(id)!) && <span className="font-medium text-amber-800">Threatened +{THREATENED_BONUS}. </span>}
                  {shortReason(board, state, id)}
                </span>
              </button>
              <button
                onClick={() => onAdd(id)}
                disabled={!playable}
                aria-label={playable ? `Add ${name} for ${points(gain)}` : `${name} can't be added yet`}
                className="mt-1.5 rounded-lg bg-emerald-700 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:bg-stone-200 disabled:text-stone-600"
              >
                {playable ? (gain > 0 ? `Add +${gain}` : 'Add') : 'Not yet'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
