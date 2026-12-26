import { STEP_POINTS, chainSteps, linksOf, nameOf } from '../../lib/game';
import type { Board, GameState } from '../../lib/game';
import { ROW_HEIGHT, layoutWeb } from '../../lib/webLayout';
import { Photo } from './Photo';

const STEP_NAMES = ['Plants and fungi', 'Eat plants', 'Hunters', 'Top hunters'];
const BAND_COLORS = ['bg-emerald-100', 'bg-lime-50', 'bg-sky-50', 'bg-indigo-50'];

interface Props {
  board: Board;
  state: GameState;
  /** The plants the setback would take now */
  risk: string[];
  /** The species just added, which is the one that animates */
  fresh: string | null;
  /** A species in the patch, or one of the cards on offer */
  selected: string | null;
  onSelect: (id: string | null) => void;
}

/** The patch as a food web: photos joined by a line for each link. */
export function WebView({ board, state, risk, fresh, selected, onSelect }: Props) {
  const { patch } = state;
  const steps = chainSteps(board, patch);
  const { spots, bands, height } = layoutWeb(patch, steps, STEP_POINTS.length - 1);
  const links = board.links.filter(l => spots.has(l.from) && spots.has(l.to));
  const near = selected ? new Set([selected, ...linksOf(board, patch, selected).flatMap(l => [l.from, l.to])]) : null;
  const smothered = new Set(state.invaderPresent ? board.invader?.targets : []);

  if (patch.length === 0) {
    return (
      <section aria-label="Your patch" className="rounded-xl bg-emerald-50 p-8 text-center text-sm text-stone-600">
        Your patch is empty. Add a plant to start again.
      </section>
    );
  }

  return (
    <section aria-label="Your patch" className="relative overflow-hidden rounded-xl border border-emerald-200" style={{ height }}>
      {bands.map(band => (
        <div key={band.step} className={`absolute inset-x-0 ${BAND_COLORS[band.step]}`} style={{ top: band.top, height: band.height }}>
          <h2 className="absolute left-2 top-1 text-[11px] font-medium text-stone-600">
            {STEP_NAMES[band.step]}{STEP_POINTS[band.step] > 0 && ` +${STEP_POINTS[band.step]}`}
          </h2>
        </div>
      ))}
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
        {links.map(l => {
          const [a, b] = [spots.get(l.from)!, spots.get(l.to)!];
          const lit = selected !== null && (l.from === selected || l.to === selected);
          const isNew = fresh !== null && (l.from === fresh || l.to === fresh);
          return (
            <line
              key={`${l.from}|${l.to}`}
              x1={`${b.x}%`} y1={b.y} x2={`${a.x}%`} y2={a.y}
              pathLength={1}
              strokeLinecap="round"
              strokeWidth={lit ? 4 : 2.5}
              className={`${isNew ? 'patch-draw' : ''} ${lit ? 'stroke-emerald-700' : near ? 'stroke-emerald-600/20' : 'stroke-emerald-600/60'}`}
            />
          );
        })}
      </svg>
      {patch.map(id => {
        const spot = spots.get(id)!;
        const count = linksOf(board, patch, id).length;
        const danger = smothered.has(id) ? 'being smothered' : risk.includes(id) ? `at risk from: ${board.setback.name}` : null;
        return (
          <button
            key={id}
            onClick={() => onSelect(id === selected ? null : id)}
            aria-pressed={id === selected}
            className={`absolute w-[20%] -translate-x-1/2 flex flex-col items-center gap-0.5 ${near && !near.has(id) ? 'opacity-50' : ''}`}
            style={{ left: `${spot.x}%`, top: spot.y - 22, height: ROW_HEIGHT - 6 }}
          >
            <span className={`relative flex ${id === fresh ? 'patch-pop' : ''}`}>
              {id === fresh && <span aria-hidden="true" className="patch-ring absolute inset-0 rounded-full bg-emerald-400" />}
              <Photo
                board={board}
                id={id}
                className={`relative h-11 w-11 rounded-full text-xl ring-2 ${
                  id === selected ? 'ring-4 ring-emerald-700' : danger ? 'ring-amber-600' : near?.has(id) ? 'ring-emerald-700' : 'ring-white'
                }`}
              />
              {danger && (
                <span aria-hidden="true" className="absolute -right-2 -top-1 text-base leading-none">
                  {smothered.has(id) ? '🥀' : board.setback.icon}
                </span>
              )}
            </span>
            <span className="line-clamp-2 rounded bg-white/70 px-0.5 text-center text-[11px] leading-[13px] text-stone-900">{nameOf(board, id)}</span>
            <span className="sr-only">, {count} link{count === 1 ? '' : 's'}{danger ? `, ${danger}` : ''}</span>
          </button>
        );
      })}
    </section>
  );
}
