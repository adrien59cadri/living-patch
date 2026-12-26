import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { COST_PER_STEP, canAdd, canLive, costOf, nameOf, scoreOf } from '../../lib/game';
import type { Board, GameState } from '../../lib/game';
import { pointLines } from '../../lib/points';
import { ConservationBadge } from '../ConservationBadge';
import { Photo } from './Photo';
import { PointList } from './Points';

interface Props {
  board: Board;
  state: GameState;
  id: string;
  over: boolean;
  onClose: () => void;
  onAdd: (id: string) => void;
  /** How the species fits the patch right now */
  children: ReactNode;
}

/** Everything about one species, read without leaving the game or using a turn. */
export function AboutSheet({ board, state, id, over, onClose, onAdd, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const species = board.speciesById.get(id)!;
  const name = nameOf(board, id);
  const offered = !over && state.row.includes(id);
  const playable = offered && canAdd(board, state, id);
  const cost = costOf(board, state.patch, id);
  const tooDear = offered && !playable && canLive(board, state, id);
  const why = [
    cost.step === 0 ? '1 for a plant or fungus' : `1, and ${COST_PER_STEP * cost.step} for its place in the food chain`,
    cost.away > 0 && `${cost.away} because it belongs in other land`,
    cost.threatened && '1 because it is threatened',
    cost.extraFood > 0 && `less ${cost.extraFood} for the extra food it finds here (an animal never costs under 2)`,
  ].filter(Boolean).join(', ');
  const earns = pointLines(board, { patch: state.patch, held: false }, { patch: [...state.patch, id], held: false });
  const gain = scoreOf(board, [...state.patch, id]).total - scoreOf(board, state.patch).total;

  // The browser keeps focus inside, closes on Escape, and gives focus back afterwards
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    return () => el?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={`About ${name}`}
      onClose={onClose}
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}
      className="mx-auto mb-0 mt-auto max-h-[85dvh] w-full max-w-lg overflow-hidden rounded-t-2xl bg-white p-0 text-stone-800 backdrop:bg-black/50 sm:my-auto sm:rounded-2xl"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="min-h-0 overflow-y-auto">
          <Photo board={board} id={id} className="h-52 w-full text-6xl" />
          <div className="space-y-3 p-4">
            <div>
              <h2 className="text-xl font-bold text-stone-900">{name}</h2>
              {species.latin_name && <p className="text-sm italic text-stone-600">{species.latin_name}</p>}
              {species.conservation_status && <p className="mt-1"><ConservationBadge status={species.conservation_status} /></p>}
            </div>
            <p className="text-sm leading-6">{species.functional_description}</p>
            <div className="rounded-lg bg-stone-100 p-3 text-sm">
              <h3 className="mb-1 font-semibold text-stone-900">In your patch</h3>
              {children}
              {(playable || tooDear) && <p className="mt-2"><strong>Costs {cost.total} effort</strong>: {why}. You have {state.effort}.</p>}
              {(playable || tooDear) && (
                <div className="mt-2">
                  <p><strong>Earns {gain} point{gain === 1 ? '' : 's'}</strong>{gain === 0 ? ' now. Plants earn points through the animals they feed.' : ' now:'}</p>
                  {gain > 0 && <PointList lines={earns} />}
                </div>
              )}
            </div>
            <p className="text-xs text-stone-600">
              {species.image?.author && <>Photo: {species.image.author}. </>}
              <Link to={`/species/${id}`} className="text-emerald-700 underline">Open the full page</Link>. Your game is saved.
            </p>
          </div>
        </div>
        <div className="flex gap-2 border-t border-stone-200 p-3">
          <button
            onClick={() => dialog.current?.close()}
            className="flex-1 rounded-lg border border-stone-300 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50"
          >
            Back to the game
          </button>
          {offered && (
            <button
              onClick={() => onAdd(id)}
              disabled={!playable}
              className="flex-1 rounded-lg bg-emerald-700 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:bg-stone-200 disabled:text-stone-600"
            >
              {playable ? `Add to patch${gain > 0 ? ` +${gain}` : ''}` : tooDear ? `Save ${cost.total - state.effort} more effort` : "Can't be added yet"}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
