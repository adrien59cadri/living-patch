import { nameOf } from '../../lib/ground';
import { formIcon, formLabel } from '../../lib/labels';
import { FORMS } from '../../../../pack-tools/lib/vocabulary';
import type { Board } from '../../lib/board';
import type { Ahead, OneStep } from '../../lib/ahead';

const listed = (board: Board, ids: string[]) => {
  const names = ids.slice(0, 2).map(id => nameOf(board, id));
  return ids.length > 2 ? `${names.join(', ')} or ${ids.length - 2} more` : names.join(' or ');
};

const kindOf = (board: Board, id: string) => {
  const form = board.speciesById.get(id)!.form;
  return (FORMS as Record<string, { group: string }>)[form]?.group ?? form;
};

interface Props {
  board: Board;
  ahead: Ahead;
  row: string[];
  /** The species whose openers are marked among the cards */
  shown: string | null;
  onShow: (entry: OneStep | null) => void;
}

/** What still waits in the pile of this chapter, to plan for. Its order stays hidden */
export function AheadPanel({ board, ahead, row, shown, onShow }: Props) {
  const close = ahead.close.map(entry => {
    const kind = kindOf(board, entry.id);
    const words = [entry.pull && `pull out ${nameOf(board, entry.pull)}`, ...entry.needs.map(n => `add ${listed(board, n)}`)].filter(Boolean).join(', and ');
    return { entry, kind, words };
  }).sort((a, b) => a.kind.localeCompare(b.kind) || a.words.localeCompare(b.words));
  const far = ahead.far.map(id => ({ id, kind: kindOf(board, id) })).sort((a, b) => a.kind.localeCompare(b.kind));
  return (
    <section aria-label="What could come" className="mb-2 max-h-[22dvh] overflow-y-auto rounded-lg border border-stone-200 bg-stone-50 p-2 text-xs leading-4 text-stone-700">
      {ahead.ready > 0 && <p>{ahead.ready} more could be added now, once dealt{ahead.risky > 0 && <>, {ahead.risky} of them at risk</>}.</p>}
      {ahead.close.length > 0 && (
        <>
          <h3 className="mt-1 font-semibold text-stone-800">One step away</h3>
          <ul className="divide-y divide-stone-200">
            {close.map(({ entry, kind, words }) => {
              const { id, needs } = entry;
              const onOffer = needs.some(n => n.some(p => row.includes(p)));
              return (
                <li key={id} className="flex items-center gap-2 py-1">
                  <button onClick={() => onShow(shown === id ? null : entry)} aria-pressed={shown === id} className="min-w-0 flex-1 text-left">
                    <span aria-hidden="true">{formIcon(kind)} </span><span className="font-medium text-stone-900">{formLabel(kind)}</span>: {words}
                    {shown === id && needs.length > 0 && <span className="block font-medium text-emerald-800">{onOffer ? 'Marked on your cards.' : 'Not on offer yet: further down the pile.'}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {far.length > 0 && (
        <>
          <h3 className="mt-1 font-semibold text-stone-800">Further off</h3>
          <ul className="divide-y divide-stone-200">
            {far.map(({ id, kind }) => <li key={id} className="py-1"><span aria-hidden="true">{formIcon(kind)} </span>{formLabel(kind)}</li>)}
          </ul>
        </>
      )}
    </section>
  );
}
