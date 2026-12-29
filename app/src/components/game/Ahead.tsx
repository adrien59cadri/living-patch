import { nameOf } from '../../lib/ground';
import type { Board } from '../../lib/board';
import type { Ahead, OneStep } from '../../lib/ahead';
import { Photo } from './Photo';

const listed = (board: Board, ids: string[]) => {
  const names = ids.slice(0, 2).map(id => nameOf(board, id));
  return ids.length > 2 ? `${names.join(', ')} or ${ids.length - 2} more` : names.join(' or ');
};

const count = (n: number, one: string, many = `${one}s`) => (n === 0 ? null : `${n} more ${n === 1 ? one : many}`);

interface Props {
  board: Board;
  ahead: Ahead;
  row: string[];
  /** The species whose openers are marked among the cards */
  shown: string | null;
  onShow: (entry: OneStep | null) => void;
  onRead: (id: string) => void;
}

/** What still waits in the pile of this chapter, to plan for. Its order stays hidden */
export function AheadPanel({ board, ahead, row, shown, onShow, onRead }: Props) {
  const far = [count(ahead.far.plants, 'plant or fungus', 'plants and fungi'), count(ahead.far.hunters, 'hunter'), count(ahead.far.animals, 'other animal')].filter(Boolean);
  return (
    <section aria-label="What could come" className="mb-2 max-h-[22dvh] overflow-y-auto rounded-lg border border-stone-200 bg-stone-50 p-2 text-xs leading-4 text-stone-700">
      {ahead.ready > 0 && <p>{ahead.ready} more could be added now, once dealt{ahead.risky > 0 && <>, {ahead.risky} of them at risk</>}.</p>}
      {ahead.close.length > 0 && (
        <>
          <h3 className="mt-1 font-semibold text-stone-800">One step away</h3>
          <ul className="divide-y divide-stone-200">
            {ahead.close.map(entry => {
              const { id, needs, pull } = entry;
              const name = nameOf(board, id);
              const words = [pull && `pull out ${nameOf(board, pull)}`, ...needs.map(n => `add ${listed(board, n)}`)].filter(Boolean).join(', and ');
              const onOffer = needs.some(n => n.some(p => row.includes(p)));
              return (
                <li key={id} className="flex items-center gap-2 py-1">
                  <button onClick={() => onRead(id)} aria-haspopup="dialog" aria-label={`Read more about ${name}`} className="shrink-0">
                    <Photo board={board} id={id} className="h-8 w-8 rounded-md text-base grayscale" />
                  </button>
                  <button onClick={() => onShow(shown === id ? null : entry)} aria-pressed={shown === id} className="min-w-0 flex-1 text-left">
                    <span className="font-medium text-stone-900">{name}</span>: {words}
                    {shown === id && needs.length > 0 && <span className="block font-medium text-emerald-800">{onOffer ? 'Marked on your cards.' : 'Not on offer yet: further down the pile.'}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {far.length > 0 && <p className="mt-1">Further off: {far.join(', ')}.</p>}
    </section>
  );
}
