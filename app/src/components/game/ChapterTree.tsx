import { ACTIONS, ACTION_BRANCHES } from '../../lib/actions';
import type { ActionId, ActionNow } from '../../lib/actions';
import type { Board } from '../../lib/board';

type Props = { board?: Board; actions?: ActionNow[] };

const SHOWN: ActionId[] = [
  'volunteer', 'pull', 'crew', 'seed', 'nursery', 'share',
  'fence', 'cull', 'hunt', 'deer_fence',
  'mend', 'build', 'outlet', 'close', 'drain', 'pond', 'dam', 'ladder', 'open',
  'protect', 'mow_part', 'mow', 'mow_plan', 'girdle', 'fell', 'gap_plan', 'box', 'corridor',
];

/** A catalogue on the map, or the actions relevant to the current patch. */
export function ChapterTree({ board, actions }: Props) {
  const actionEntries = actions ?? SHOWN.map(id => {
    const action = ACTIONS[id];
    return { id, icon: action.icon, name: typeof action.name === 'string' ? action.name : 'Name varies by place' };
  });
  const entries = [{ id: 'plant' as const, icon: '🌱', name: 'Plant cards' }, ...actionEntries.filter(entry => SHOWN.includes(entry.id))];
  const chapter = (id: ActionId | 'plant') => {
    if (id === 'plant') return 1;
    const from = ACTIONS[id].from;
    return typeof from === 'function' ? board ? from(board) ?? 1 : 'Varies' : from ?? 1;
  };
  const columns = [1, 2, 3, 4, 5, 'Varies'] as const;
  const used = columns.filter(col => entries.some(entry => chapter(entry.id) === col));
  return (
    <section aria-label="Actions by chapter" className="min-w-0 rounded-lg border border-stone-200 bg-white p-4">
      <h2 className="text-lg font-semibold text-stone-900">🌳 Actions by chapter</h2>
      <p className="mt-1 text-sm">Each action appears where it first opens. Some also need a suitable place or other work first.</p>
      <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Scroll actions by chapter">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead>
            <tr>
              <th scope="col" className="p-2">Branch</th>
              {used.map(col => <th scope="col" key={col} className="p-2">{typeof col === 'number' ? `Chapter ${col}` : 'Varies by place'}</th>)}
            </tr>
          </thead>
          <tbody>
            {Object.entries(ACTION_BRANCHES).map(([id, branch]) => {
              const row = entries.filter(entry => entry.id === 'plant' ? id === 'plants' : ACTIONS[entry.id].branch === id);
              if (!row.length) return null;
              return (
                <tr key={id} className="border-t border-stone-200 align-top">
                  <th scope="row" className="p-2"><span aria-hidden="true">{branch.icon} </span>{branch.name}</th>
                  {used.map(col => (
                    <td key={col} className="p-2">
                      <ul className="space-y-2">
                        {row.filter(entry => chapter(entry.id) === col).map(entry => (
                          <li key={entry.id}>
                            <span aria-hidden="true" className={`mr-1 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 ${'status' in entry && entry.status === 'done' ? 'border-emerald-700 bg-emerald-200' : 'status' in entry && entry.status === 'locked' ? 'border-dashed border-stone-400 bg-stone-100' : 'border-emerald-700 bg-white'}`}>{entry.icon}</span>{entry.name}
                            {'status' in entry && <span className="block text-xs">{entry.status === 'done' ? 'Done' : entry.status === 'locked' ? 'Locked' : 'Chapter open'}</span>}
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
