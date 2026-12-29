import { useState } from 'react';
import { dangersOf } from '../../lib/game';
import { countOf, isThreatened, nameOf } from '../../lib/ground';
import { STEP_POINTS } from '../../lib/numbers';
import { chainSteps, isThriving, linksOf, pillarsOf } from '../../lib/score';
import { TightName } from './TightName';
import type { Board, GameState } from '../../lib/board';
import { ROW_HEIGHT, layoutWeb } from '../../lib/webLayout';
import { Photo } from './Photo';
import type { Marks } from '../../lib/points';

const REEF_STEPS = ['Plants, algae and filter feeders', 'First consumers', 'Hunters', 'Top hunters'];
const STEP_NAMES = ['Plants and fungi', 'Eat plants', 'Hunters', 'Top hunters'];
const BAND_COLORS = ['bg-emerald-100', 'bg-lime-50', 'bg-sky-50', 'bg-indigo-50'];

/** From this many species on, a web with every line in it can't be read any more */
const CROWDED = 24;
/** Few enough that a bad turn can end them */
const FEW = 3;
type Filter = 'all' | 'danger' | 'few' | 'pillars';

interface Props {
  board: Board;
  state: GameState;
  /** The species just added, which is the one that animates */
  fresh: string | null;
  /** A species in the patch, or one of the cards on offer */
  selected: string | null;
  onSelect: (id: string | null) => void;
  /** What to light up, and the points to show on species */
  lit?: Marks[];
  points?: Map<string, number>;
}

/** The patch as a food web: photos joined by a line for each link. */
export function WebView({ board, state, fresh, selected, onSelect, lit = [], points }: Props) {
  const [chosen, setFilter] = useState<Filter>('all');
  const { patch } = state;
  const steps = chainSteps(board, patch);
  const near = selected ? new Set([selected, ...linksOf(board, patch, selected).flatMap(l => [l.from, l.to])]) : null;
  const dangers = dangersOf(board, state);
  const pillars = pillarsOf(board, patch);
  const isCrowded = patch.length >= CROWDED;
  const groups: Record<Filter, string[]> = {
    all: patch,
    danger: patch.filter(id => dangers.has(id)),
    few: patch.filter(id => countOf(board, state, id) <= FEW),
    pillars: patch.filter(id => pillars.has(id)),
  };
  // Back to all of them once a group is empty, or the patch is small again
  const filter = isCrowded && groups[chosen].length > 0 ? chosen : 'all';
  // What was just added or tapped always shows, with what a tapped one is linked to
  const inView = new Set(filter === 'all' ? patch : [...groups[filter], ...(fresh ? [fresh] : []), ...(near ?? [])]);
  const shown = patch.filter(id => inView.has(id));
  const { spots, bands, height } = layoutWeb(shown, steps, STEP_POINTS.length - 1);
  // Links have no direction here: a pair is the same either way round
  const pair = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const scoredLinks = new Set(selected ? [] : lit.flatMap(m => m.links.map(([a, b]) => pair(a, b))));
  const scored = new Set(selected ? [] : lit.flatMap(m => m.species));

  const links = board.links.filter(l => spots.has(l.from) && spots.has(l.to))
    .filter(l => !isCrowded || filter !== 'all' || [selected, fresh].some(id => id !== null && (l.from === id || l.to === id)) || scoredLinks.has(pair(l.from, l.to)));

  if (patch.length === 0) {
    return (
      <section aria-label="Your patch" className="rounded-xl bg-emerald-50 p-8 text-center text-sm text-stone-600">
        Your patch is empty. Add a plant to start again.
      </section>
    );
  }

  return (
    <>
    {isCrowded && (
      <div className="mb-2 space-y-1">
        <div role="group" aria-label="Show in the patch" className="flex flex-wrap gap-1.5 text-sm">
          {([['all', 'All'], ['danger', 'In danger'], ['few', 'Few left'], ['pillars', 'Pillars']] as const).map(([id, name]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              aria-pressed={filter === id}
              disabled={groups[id].length === 0}
              className={`rounded-full border px-3 py-1.5 ${filter === id ? 'border-emerald-800 bg-emerald-800 text-white' : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-50 disabled:bg-stone-100 disabled:text-stone-600'}`}
            >
              {name} {groups[id].length}
            </button>
          ))}
        </div>
        {filter === 'all' && <p className="text-xs text-stone-600">With this many species, lines only show for the one you tap.</p>}
      </div>
    )}
    <section aria-label="Your patch" className="relative overflow-hidden rounded-xl border border-emerald-200" style={{ height }}>
      {bands.map(band => (
        <div key={band.step} className={`absolute inset-x-0 ${BAND_COLORS[band.step]}`} style={{ top: band.top, height: band.height }}>
          <h2 className="absolute left-2 top-1 text-[11px] font-medium text-stone-600">
            {(board.settlement ? REEF_STEPS : STEP_NAMES)[band.step]}{STEP_POINTS[band.step] > 0 && ` +${STEP_POINTS[band.step]}`}
          </h2>
        </div>
      ))}
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
        {[...links].sort((a, b) => Number(scoredLinks.has(pair(a.from, a.to))) - Number(scoredLinks.has(pair(b.from, b.to)))).map(l => {
          const [a, b] = [spots.get(l.from)!, spots.get(l.to)!];
          const isLit = selected !== null && (l.from === selected || l.to === selected);
          const isNew = fresh !== null && (l.from === fresh || l.to === fresh);
          const isScored = scoredLinks.has(pair(l.from, l.to));
          return (
            <line
              key={`${l.from}|${l.to}`}
              x1={`${b.x}%`} y1={b.y} x2={`${a.x}%`} y2={a.y}
              pathLength={1}
              strokeLinecap="round"
              strokeWidth={isScored ? 5 : isLit ? 4 : 2.5}
              className={`${isNew ? 'patch-draw' : ''} ${isScored ? 'stroke-violet-500' : isLit ? 'stroke-emerald-700' : near ? 'stroke-emerald-600/20' : 'stroke-emerald-600/60'}`}
            />
          );
        })}
      </svg>
      {shown.map(id => {
        const spot = spots.get(id)!;
        const count = linksOf(board, patch, id).length;
        const danger = dangers.get(id);
        const isFenced = state.fenced.includes(id);
        const isRare = isThreatened(board.speciesById.get(id)!);
        const earned = selected ? undefined : points?.get(id);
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
                  id === selected ? 'ring-4 ring-emerald-700' : scored.has(id) ? 'ring-4 ring-violet-600' : danger ? 'ring-amber-600' : near?.has(id) ? 'ring-emerald-700' : 'ring-white'
                }`}
              />
              {danger && (
                <span aria-hidden="true" className="absolute -right-2 -top-1 text-base leading-none">
                  {danger.icon}
                </span>
              )}
              <span aria-hidden="true" className={`absolute bottom-0.5 -left-2.5 min-w-5 rounded-full px-1 text-center text-[11px] font-bold leading-4 ring-1 ${isThriving(board, state, id) ? 'bg-amber-300 text-stone-900 ring-amber-700' : 'bg-white text-stone-900 ring-stone-400'}`}>
                {countOf(board, state, id)}
              </span>
              {!!earned && (
                <span aria-hidden="true" className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-violet-700 px-1.5 text-xs font-bold leading-4 text-white ring-1 ring-white">
                  +{earned}
                </span>
              )}
              {isRare && <span aria-hidden="true" title="Threatened" className="absolute -left-4 top-3 text-sm leading-none">⭐</span>}
              {pillars.has(id) && (
                <span aria-hidden="true" className="absolute bottom-0.5 -right-4 rounded-full bg-emerald-800 px-1.5 text-[11px] font-bold leading-4 text-white ring-1 ring-white">
                  🔗{count}
                </span>
              )}
              {isFenced && <span aria-hidden="true" className="absolute -left-2 -top-1 text-sm leading-none">🛡️</span>}
            </span>
            <TightName name={nameOf(board, id)} className="rounded bg-white/70 px-0.5 text-center text-[11px] leading-[13px] text-stone-900" />
            <span className="sr-only">, {countOf(board, state, id)} here{isThriving(board, state, id) ? ', thriving' : ''}, {count} link{count === 1 ? '' : 's'}{isRare ? ', threatened' : ''}{earned ? `, just earned ${earned}` : ''}{pillars.has(id) ? ', a pillar of your patch' : ''}{danger ? `, ${danger.text}` : ''}{isFenced ? ', fenced' : ''}</span>
          </button>
        );
      })}
    </section>
    </>
  );
}
