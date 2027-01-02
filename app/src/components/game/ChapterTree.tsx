import { skirmishBlock } from '../../lib/campaignWork';
import { ACTIONS, ACTION_BRANCHES, actionsNow } from '../../lib/actions';
import type { ActionId, ActionNow } from '../../lib/actions';
import type { Board, GameState, Move } from '../../lib/board';
import { nearbyOf } from '../../lib/needs';
import { priceOf } from '../../lib/prices';
import { learnText, TREE } from '../../lib/tree';
import type { LearnId } from '../../lib/tree';

type Props = { board?: Board; state?: GameState; actions?: ActionNow[]; learned?: LearnId[] };
type Entry = Pick<ActionNow, 'icon' | 'name'> & { id: ActionId | 'plant'; status?: ActionNow['status']; first?: ActionNow['first']; when?: string };

const OUTSIDE_PLAN: ActionId[] = ['stepBack', 'wall', 'shell', 'stock', 'survey'];
const SHOWN = (Object.keys(ACTIONS) as ActionId[]).filter(id => !OUTSIDE_PLAN.includes(id));

function candidates(board: Board, state: GameState, id: ActionId): Move[] {
  switch (id) {
    case 'pull': return Object.keys(state.cover).map(id => ({ type: 'pull', id }));
    case 'seed': return state.patch.map(id => ({ type: 'seed', id }));
    case 'fence': return state.patch.map(id => ({ type: 'fence', id }));
    case 'box': return [...new Set([...state.patch, ...state.row, ...nearbyOf(board, state)])].map(id => ({ type: 'box', id }));
    case 'open': return (board.opens ?? []).map(({ to }) => ({ type: 'open', id: to }));
    case 'ladder': return (board.opens ?? []).map(({ to }) => ({ type: 'ladder', id: to }));
    case 'corridor': return (board.roads ?? []).map(({ to }) => ({ type: 'corridor', id: to }));
    case 'shell': case 'stock': case 'survey': return [{ type: id }];
    default: return [{ type: id }];
  }
}

function fitsLand(board: Board, state: GameState, id: ActionId) {
  if (id !== 'mow_part' && id !== 'mow' && id !== 'mow_plan' && id !== 'girdle' && id !== 'fell' && id !== 'gap_plan') return true;
  if (ACTIONS[id].isDone?.(state)) return true;
  const field = id === 'mow_part' || id === 'mow' || id === 'mow_plan';
  if (field ? state.woody === undefined : state.light === undefined) return false;
  const long = state.long && { ...state.long, chapter: Math.max(state.long.chapter ?? 1, 2) };
  return [0, 1, 2, 3].some(level => {
    const later = { ...state, long, ...(field ? { woody: level } : { light: level, opensAt: undefined }) };
    return priceOf({ ...board, campaignTools: undefined, skirmishTools: undefined }, later, { type: id }) !== null;
  });
}

function Details({ entry, board, state, learned, moves, opens }: { entry: Entry; board?: Board; state?: GameState; learned: LearnId[]; moves: Move[]; opens: number | 'Varies' }) {
  if (entry.id === 'plant') return <span className="block text-xs">
    <span className="block">Known: yes</span>
    <span className="block">Accessible: {board && state ? state.row.some(id => priceOf(board, state, { type: 'add', id }) !== null) ? 'yes' : 'not now' : 'depends on the place'}</span>
    <span className="block">Paid: for each card</span>
  </span>;
  const action = ACTIONS[entry.id];
  const world = TREE.find(branch => branch.move === (entry.id === 'ladder' ? 'open' : entry.id));
  const missing = entry.first ? entry.first.filter(item => !item.isLearned).map(item => item.id)
    : (world?.first ?? []).filter(id => !learned.includes(id));
  if (!board || !state) return <span className="block text-xs">
    <span className="block">Known: {missing.length ? 'not yet' : 'yes'}</span>
    {missing.map(id => <span className="block" key={id}>{learnText(id)}</span>)}
    <span className="block">Accessible: depends on the place</span>
    <span className="block">Paid: in each patch</span>
  </span>;
  const available = moves.some(move => move.type === entry.id && priceOf(board, state, move) !== null);
  const lock = skirmishBlock(board, entry.id);
  const campaignMissing = lock || (board.campaignTools && action.needs?.some(need => need !== 'volunteer' && !state.campaignKnown?.includes(need)));
  const permanent = !!action.isDone && entry.id !== 'volunteer';
  const paid = entry.id === 'pond' ? state.long?.hasPond ? 'yes' : 'not yet'
    : entry.id === 'protect' ? entry.status === 'done' ? 'for this danger' : 'for each danger'
    : entry.id === 'open' || entry.id === 'ladder' || entry.id === 'corridor' ? 'for each connection'
    : entry.id === 'fence' || entry.id === 'seed' || entry.id === 'box' ? 'for each species'
    : entry.status === 'done' && permanent ? 'yes' : permanent ? 'not yet' : 'each use';
  return <span className="block text-xs">
    <span className="block">Known: {missing.length || campaignMissing ? 'not yet' : 'yes'}</span>
    {missing.map(id => <span className="block" key={id}>{learnText(id)}</span>)}
    <span className="block">Accessible: {entry.status === 'done' ? 'already in place' : entry.status === 'unavailable' ? 'not here' : typeof opens === 'number' && opens > (state.long?.chapter ?? 1) ? `from chapter ${opens}` : available ? 'yes' : 'not now'}</span>
    {(board.campaignTools || lock) && entry.when && <span className="block">{entry.when}</span>}
    <span className="block">Paid: {paid}</span>
  </span>;
}

/** A catalogue on the map, or the actions relevant to the current patch. */
export function ChapterTree({ board, state, actions, learned = [] }: Props) {
  const moves = board && state ? SHOWN.flatMap(id => candidates(board, state, id)) : [];
  const patchActions = board && state
    ? actionsNow(board, state, SHOWN.filter(id => (!board.campaignTools || board.campaignTools.available.some(tool => tool === id)) && fitsLand(board, state, id)), moves, learned)
    : undefined;
  const actionEntries = actions ?? patchActions ?? SHOWN.map(id => {
    const action = ACTIONS[id];
    return { id, icon: action.icon, name: typeof action.name === 'string' ? action.name : 'Name varies by place' };
  });
  const entries: Entry[] = [{ id: 'plant', icon: '🌱', name: 'Plant cards' }, ...actionEntries.filter(entry => SHOWN.includes(entry.id))];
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
      <p className="mt-1 text-sm">Scroll sideways to see later chapters. Use the arrow keys when the table is focused.</p>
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
                            {board && !state && entry.status ? <span className="block text-xs">{entry.status === 'done' ? 'Done' : entry.status === 'locked' ? 'Locked' : 'Chapter open'}</span>
                              : <Details entry={entry} board={board} state={state} learned={learned} moves={moves} opens={chapter(entry.id)} />}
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
