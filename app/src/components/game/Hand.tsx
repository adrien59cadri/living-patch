import { SWAP_COST, THREATENED_BONUS, blockerOf, canAdd, canDo, canLive, costOf, incomeOf, isKeystone, isThreatened, linksOf, missingFor, nameOf, rootingFor, unlockedBy, wouldBeHit } from '../../lib/game';
import type { Board, GameState } from '../../lib/game';
import { ACTION_STYLE } from './actionStyle';
import { Forecast } from './Risks';
import { Photo } from './Photo';

function shortReason(board: Board, state: GameState, id: string): string {
  const blocker = blockerOf(board, state, id);
  if (blocker) return `Pull out ${nameOf(board, blocker.species.id)} first`;
  const [need] = missingFor(board, state, id);
  if (need) {
    const [rooting] = rootingFor(board, state, id);
    if (rooting) return `${nameOf(board, rooting.id)} feeds it once rooted, in ${rooting.turns} turn${rooting.turns === 1 ? '' : 's'}`;
    const [first, ...more] = need.providers;
    return `Needs ${nameOf(board, first)}${more.length > 0 ? ` or ${more.length} other${more.length === 1 ? '' : 's'}` : ''}`;
  }
  const lets = unlockedBy(board, state, id);
  if (lets.length > 0) return `${board.needs.has(id) ? 'Lets in' : 'Will feed'} ${nameOf(board, lets[0])}${lets.length > 1 ? ` and ${lets.length - 1} more` : ''}`;
  const links = linksOf(board, state.patch, id).length;
  return links > 0 ? `${links} link${links === 1 ? '' : 's'} with your patch` : 'No links yet';
}

interface Props {
  board: Board;
  state: GameState;
  /** Opens the details, which is free */
  onRead: (id: string) => void;
  onAdd: (id: string) => void;
  /** Left out in the guided game when it is not time for them */
  onSwap?: () => void;
  onEnd?: () => void;
}

/** The species on offer. Stays at the bottom of the screen, and scrolls sideways. */
export function Hand({ board, state, onRead, onAdd, onSwap, onEnd }: Props) {
  return (
    <section
      aria-label="Choose one"
      className="-mx-4 border-t border-stone-300 bg-white px-4 py-2 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] [@media(min-height:600px)]:sticky [@media(min-height:600px)]:bottom-0 z-[8]"
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-stone-800">
          Effort <span className="text-lg leading-none text-emerald-800">{state.effort}</span>{' '}
          <span className="whitespace-nowrap font-normal text-stone-600">+{incomeOf(board, state)} a turn</span>
        </h2>
        <div className="flex items-center gap-2">
          {onSwap && <button
            onClick={onSwap}
            disabled={!canDo(board, state, { type: 'swap' })}
            className={`${ACTION_STYLE} px-3 py-1.5 text-sm`}
          >
            New cards · {SWAP_COST}
          </button>}
          {onEnd && <button onClick={onEnd} className="rounded-lg bg-stone-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-stone-900">End turn</button>}
        </div>
      </div>
      {onEnd && <Forecast key={state.turn} board={board} state={state} />}
      <ul className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1">
        {state.row.map(id => {
          const playable = canAdd(board, state, id);
          const cost = costOf(board, state.patch, id).total;
          const tooDear = !playable && canLive(board, state, id);
          const name = nameOf(board, id);
          return (
            <li
              key={id}
              className={`flex w-[8.75rem] shrink-0 snap-start scroll-ml-4 flex-col rounded-lg border border-stone-300 p-2 ${playable ? 'bg-white' : 'bg-stone-100'}`}
            >
              <button onClick={() => onRead(id)} aria-haspopup="dialog" className="flex flex-1 flex-col text-left">
                <span className="flex items-center gap-2">
                  <Photo board={board} id={id} className={`h-10 w-10 rounded-md text-xl ${playable ? '' : 'grayscale'}`} />
                  <span className="line-clamp-3 text-xs font-medium leading-4 text-stone-900">{name}</span>
                </span>
                <span className="mt-1 line-clamp-3 min-h-8 text-xs leading-4 text-stone-600">
                  {board.wish?.kind === 'bring' && board.wish.id === id && <span className="font-medium text-amber-800">✨ Your wish. </span>}
                  {isKeystone(board, id) && <span className="font-medium text-emerald-800">Keystone. </span>}
                  {isThreatened(board.speciesById.get(id)!) && <span className="font-medium text-amber-800">Threatened +{THREATENED_BONUS}. </span>}
                  {wouldBeHit(board, state, id) && <span className="font-medium text-amber-800">{board.setback.icon} {board.setback.risk}. </span>}
                  {board.browsed.get(id) && <span className="font-medium text-amber-800">🦌 Deer like it. </span>}
                  {shortReason(board, state, id)}
                </span>
                <span className="mt-auto pt-1 text-xs font-medium text-emerald-700 underline">Read more</span>
              </button>
              <button
                onClick={() => onAdd(id)}
                disabled={!playable}
                aria-label={playable ? `Add ${name} for ${cost} effort` : tooDear ? `${name} costs ${cost} effort, you have ${state.effort}` : `${name} can't be added yet`}
                className="mt-1.5 rounded-lg bg-emerald-700 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:bg-stone-200 disabled:text-stone-600"
              >
                {playable ? `Add · ${cost}` : tooDear ? `Costs ${cost}` : 'Not yet'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
