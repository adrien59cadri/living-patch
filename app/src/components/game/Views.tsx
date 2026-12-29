import { splitName } from '../../lib/tightName';
import { useMemo } from 'react';
import { POND } from '../../lib/water';
import { isWet, countOf, nameOf } from '../../lib/ground';
import { RUNAWAY_AT } from '../../lib/numbers';
import { isUnhunted } from '../../lib/population';
import { linksOf } from '../../lib/score';
import type { Board, GameState, Move } from '../../lib/board';
import { BIRD_FORMS, INSECT_FORMS } from '../../lib/designTokens';
import { WaterGraph } from './WaterGraph';
import { historyOf } from '../../lib/turns';
import type { Beat, History } from '../../lib/turns';
import { shapeFor, shapes } from '../../lib/silhouettes';
import { Photo } from './Photo';

/** Other ways to see a patch than the web of links */
export type PatchView = 'web' | 'crowd' | 'lines' | 'story';
const VIEWS: Record<PatchView, string> = { web: 'Web', crowd: 'Land', lines: 'Graphs', story: 'Story' };

export function ViewTabs({ view, onChange }: { view: PatchView; onChange: (view: PatchView) => void }) {
  return (
    <div>
    <p className="mb-1 text-xs text-stone-600">See your patch as</p>
    <div role="group" aria-label="How to see your patch" className="grid grid-cols-4 gap-1 rounded-lg bg-stone-200 p-1 text-sm">
      {(Object.keys(VIEWS) as PatchView[]).map(id => (
        <button key={id} onClick={() => onChange(id)} aria-pressed={view === id} className={`rounded-md py-1.5 font-medium ${view === id ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-700'}`}>
          {VIEWS[id]}
        </button>
      ))}
    </div>
    </div>
  );
}

interface Props {
  board: Board;
  state: GameState;
  selected: string | null;
  onSelect: (id: string | null) => void;
}

const FRAME = 'overflow-hidden rounded-xl border border-emerald-200';

// ---- Land: as many shapes as there are of each species, animals beside what they depend on

const WIDTH = 360;
/** Back to front. Bigger plants stand further back */
const ROWS = [
  { forms: ['tree'], size: 30, fill: 'fill-emerald-900' },
  { forms: ['shrub', 'vine'], size: 21, fill: 'fill-emerald-700' },
  { forms: [], size: 18, fill: 'fill-lime-700' },
];
const PER_ROW = 4;
const ROW_STEP = 92;
const SKY = 44;

const fillOf = (form: string) => (BIRD_FORMS.has(form) ? 'fill-sky-900' : INSECT_FORMS.has(form) ? 'fill-red-800' : 'fill-stone-800');

function Crowd({ board, state, selected, onSelect }: Props) {
  const { patch } = state;
  const form = (id: string) => board.speciesById.get(id)!.form;
  const spots = new Map<string, { x: number; y: number; size: number; fill: string }>();
  let y = SKY;
  const plants = patch.filter(id => !board.needs.has(id));
  for (const [i, row] of ROWS.entries()) {
    const here = plants.filter(id => (i === 2 ? !ROWS.some(r => r.forms.includes(form(id))) : row.forms.includes(form(id))));
    for (let start = 0; start < here.length; start += PER_ROW) {
      const line = here.slice(start, start + PER_ROW);
      // Every other line starts half a step in, so plants don't stand in columns
      line.forEach((id, k) => spots.set(id, { x: WIDTH * ((k + 0.5) / line.length), y: y + 46, size: row.size, fill: row.fill }));
      y += ROW_STEP;
    }
  }
  const hasPond = state.long?.hasPond || state.water === POND;
  const hasDam = isWet(state) || !!state.water;
  const height = Math.max(y + 24, 200) + (hasPond ? 70 : 0) + (hasDam ? 34 : 0);
  // Each animal goes by a plant it is linked to, the one with the least company, or by its prey
  const company = new Map<string, number>();
  for (const id of patch.filter(a => board.needs.has(a))) {
    const near = linksOf(board, patch, id).map(l => (l.from === id ? l.to : l.from)).filter(other => spots.has(other) && !board.needs.has(other));
    const options = near.length > 0 ? near : [...spots.keys()].filter(p => !board.needs.has(p));
    if (options.length === 0) continue;
    const host = options.reduce((best, p) => ((company.get(p) ?? 0) < (company.get(best) ?? 0) ? p : best));
    const nth = company.get(host) ?? 0;
    company.set(host, nth + 1);
    const at = spots.get(host)!;
    spots.set(id, { x: Math.min(WIDTH - 22, Math.max(22, at.x + [-24, 24, 0][nth % 3])), y: at.y - 34 - 10 * Math.floor(nth / 3) - (nth % 3 === 2 ? 14 : 0), size: 15, fill: fillOf(form(id)) });
  }
  const order = [...plants, ...patch.filter(id => board.needs.has(id))].filter(id => spots.has(id));
  const near = selected ? new Set([selected, ...linksOf(board, patch, selected).flatMap(l => [l.from, l.to])]) : null;
  return (
    <section aria-label="Your patch as a landscape" className={`relative bg-lime-100 ${FRAME}`} style={{ aspectRatio: `${WIDTH} / ${height}` }}>
      <svg viewBox={`0 0 ${WIDTH} ${height}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
        <rect width={WIDTH} height={SKY + 30} className="fill-sky-100" />
        <path d={`M0 ${SKY + 14}Q90 ${SKY - 16} 190 ${SKY + 8}T${WIDTH} ${SKY}V${height}H0Z`} className="fill-lime-100" />
        {hasPond && <ellipse cx={WIDTH / 2} cy={height - 44 - (hasDam ? 34 : 0)} rx={130} ry={30} className="fill-sky-300 stroke-lime-700" strokeWidth={3} />}
        {hasDam && <><rect y={height - 24} width={WIDTH} height={24} className="fill-sky-300" /><path d={`M${WIDTH * 0.7} ${height}l10 -34M${WIDTH * 0.7 + 10} ${height}l-4 -34M${WIDTH * 0.7 - 6} ${height - 10}l24 -10`} className="stroke-amber-900" strokeWidth={5} strokeLinecap="round" /></>}
        {order.map(id => {
          const { x, y: base, size, fill } = spots.get(id)!;
          const { box, d } = shapes[shapeFor(form(id))];
          const isPlant = !board.needs.has(id);
          return (
            <g key={id} className={fill} opacity={near && !near.has(id) ? 0.25 : 1}>
              {Array.from({ length: countOf(board, state, id) }, (_, k) => {
                // A sunflower spiral: any number of them makes a round, even group
                const r = Math.sqrt(k) * (isPlant ? 8 : 6.5);
                const [dx, dy] = [Math.cos(k * 2.4) * r, Math.sin(k * 2.4) * r * 0.55];
                return <svg key={k} viewBox={box} x={x + dx - size / 2} y={base + dy - size / 2} width={size} height={size} strokeWidth={isPlant ? 0 : 1}><path d={d} className={isPlant ? '' : 'stroke-white'} vectorEffect="non-scaling-stroke" paintOrder="stroke" /></svg>;
              })}
            </g>
          );
        })}
      </svg>
      {order.map(id => {
        const { x, y: base } = spots.get(id)!;
        const isPlant = !board.needs.has(id);
        return (
          <button
            key={id}
            onClick={() => onSelect(id === selected ? null : id)}
            aria-pressed={id === selected}
            aria-label={`${nameOf(board, id)}, ${countOf(board, state, id)} here`}
            className={`absolute flex -translate-x-1/2 justify-center ${isPlant ? 'items-start pt-[30px]' : 'items-center'}`}
            style={{ left: `${(x / WIDTH) * 100}%`, top: `${((base - (isPlant ? 14 : 13)) / height) * 100}%`, width: isPlant ? '24%' : '12%', height: `${((isPlant ? 62 : 26) / height) * 100}%` }}
          >
            {(isPlant || id === selected) && (
              <span className={`rounded px-1 text-center text-[11px] leading-[13px] ${isPlant ? 'line-clamp-2' : 'whitespace-nowrap'} ${id === selected ? 'z-10 bg-emerald-800 font-medium text-white' : 'bg-white/80 text-stone-900'}`}>
                {isPlant ? splitName(nameOf(board, id))?.kind ?? nameOf(board, id) : nameOf(board, id)} {countOf(board, state, id)}
              </span>
            )}
          </button>
        );
      })}
    </section>
  );
}

// ---- Graphs: how many there were of each species, turn by turn

/** A long game has too many turns to tell apart, so it shows the latest */
const TURNS_SHOWN = 25;
const [GRAPH_W, GRAPH_H] = [120, 32];

function Lines({ board, state, selected, onSelect, history }: Props & { history: History }) {
  const shown = history.snapshots.slice(-TURNS_SHOWN);
  const ids = [...new Set(shown.flatMap(s => Object.keys(s.count)))];
  const values = (id: string) => shown.map(s => s.count[id] ?? 0);
  const top = Math.max(12, ...ids.flatMap(values));
  const change = (id: string) => {
    const v = values(id);
    return v.length > 1 ? v[v.length - 1] - v[v.length - 2] : 0;
  };
  // What is changing comes first, and what is gone last
  const rows = ids.sort((a, b) => Number(state.patch.includes(b)) - Number(state.patch.includes(a)) || Math.abs(change(b)) - Math.abs(change(a)));
  const x = (i: number) => 4 + (i * (GRAPH_W - 8)) / Math.max(1, shown.length - 1);
  const y = (n: number) => GRAPH_H - 3 - (n * (GRAPH_H - 6)) / top;
  return (
    <section aria-label="Graphs of your patch" className={`bg-white ${FRAME}`}>
      <p className="px-3 pt-2 text-xs text-stone-600">How many there were each turn, from turn {shown[0].turn + 1} to now. Species share one scale.</p>
      {board.settlement && <details>
        <summary>Young oysters by origin</summary>
        <table className="w-full text-sm"><thead><tr><th>Turn</th><th>Older</th><th>Brought</th><th>Wild</th><th>Survey</th></tr></thead>
          <tbody className="text-center">{shown.map(({ turn, settlement: s }) => s && <tr key={turn}>
            <td>{turn + 1}</td><td>{s.grown}</td><td>{s.brought}</td><td>{s.wild}</td><td>{s.surveyed ? 'Yes' : '—'}</td>
          </tr>)}</tbody>
        </table>
      </details>}
      <WaterGraph board={board} shown={shown} x={x} />
      <ul>
        {rows.map(id => {
          const v = values(id);
          const here = state.patch.includes(id);
          const diff = change(id);
          const wild = here && isUnhunted(board, state.patch, id) && countOf(board, state, id) >= RUNAWAY_AT;
          // A species that was lost and came back has a gap in its line
          const d = v.map((n, i) => (n === 0 ? '' : `${i > 0 && v[i - 1] > 0 ? 'L' : 'M'}${x(i)} ${y(n)}`)).join('');
          const last = v.length - 1;
          return (
            <li key={id} className="border-t border-stone-200 first:border-0">
              <button
                onClick={() => onSelect(id === selected || !here ? null : id)}
                aria-pressed={id === selected}
                aria-label={`${nameOf(board, id)}: ${v.join(', ')}`}
                className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm ${id === selected ? 'bg-emerald-100' : ''}`}
              >
                <Photo board={board} id={id} className={`h-9 w-9 rounded-full ${here ? '' : 'grayscale'}`} />
                <span className={`min-w-0 flex-1 leading-4 ${here ? 'text-stone-900' : 'text-stone-600'}`}>
                  {nameOf(board, id)}
                  {wild && <span className="block text-xs text-red-800">Runs wild</span>}
                </span>
                <svg viewBox={`0 0 ${GRAPH_W} ${GRAPH_H}`} aria-hidden="true" className={`h-8 w-[120px] shrink-0 ${wild ? 'stroke-red-700' : here ? 'stroke-emerald-700' : 'stroke-stone-400'}`}>
                  <path d={`M4 ${GRAPH_H - 3}H${GRAPH_W - 4}`} className="stroke-stone-200" />
                  <path d={d} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                  {v[last] > 0 && <circle cx={x(last)} cy={y(v[last])} r={4} className={wild ? 'fill-red-700 stroke-white' : 'fill-emerald-700 stroke-white'} />}
                </svg>
                <span className="w-10 shrink-0 text-right leading-4 tabular-nums">
                  <strong className="text-stone-900">{here ? v[last] : 'gone'}</strong>
                  {here && diff !== 0 && <span className="block text-xs text-stone-600">{diff > 0 ? '▲' : '▼'} {Math.abs(diff)}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ---- Story: what happened between species, and why

const TONES: Record<Beat['tone'], string> = { good: 'ring-emerald-600', bad: 'ring-red-700', plain: 'ring-stone-400' };

type ReadPlant = (id: string) => void;

function HelperLine({ board, beat, onRead }: { board: Board; beat: Beat; onRead: ReadPlant }) {
  const { plant, amount } = beat.helper!;
  return <li className="flex items-center gap-2 text-sm font-medium text-emerald-900">
    <span className="sr-only">{beat.why}</span>
    <span aria-hidden="true">{beat.icon}</span>
    {plant && <button className="p-1 flex" onClick={() => onRead(plant)} aria-haspopup="dialog" aria-label={'Inspect nursery plant ' + nameOf(board, plant)}>
      <Photo board={board} id={plant} className="h-9 w-9 rounded-full ring-1 ring-emerald-600" />
    </button>}
    <span aria-hidden="true">{amount}</span>
  </li>;
}

function Story({ board, history, onRead }: { board: Board; history: History; onRead: ReadPlant }) {
  const turns = [...new Set(history.beats.map(b => b.turn))].reverse().slice(0, TURNS_SHOWN);
  return (
    <section aria-label="Story of your patch" className={`space-y-3 bg-white p-3 ${FRAME}`}>
      {turns.length === 0 && <p className="text-sm text-stone-600">Nothing has happened yet. Add a species, and its story starts here.</p>}
      {turns.map(turn => (
        <div key={turn}>
          <h2 className="mb-1.5 border-b border-stone-200 text-xs font-semibold text-stone-600">Turn {turn + 1}</h2>
          <ol className="space-y-2">
            {history.beats.filter(b => b.turn === turn).map((beat, i) => beat.helper ? <HelperLine key={i} board={board} beat={beat} onRead={onRead} /> : (
              <li key={i} className={`flex items-center gap-3 ${beat.follows ? 'ml-5 border-l-2 border-red-200 pl-3' : ''}`}>
                {beat.id
                  ? <Photo board={board} id={beat.id} className={`rounded-full ring-2 ${TONES[beat.tone]} ${beat.follows ? 'h-9 w-9' : 'h-11 w-11'}`} />
                  : <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xl ring-2 ${TONES[beat.tone]}`}>{beat.icon}</span>}
                <p className="text-sm leading-5 text-stone-700"><strong className="block font-semibold text-stone-900">{beat.title}</strong>{beat.why}</p>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}

export function OtherView({ view, moves, onRead, ...props }: Props & { onRead: ReadPlant; view: PatchView; moves: Move[] }) {
  const { board } = props;
  const history = useMemo(() => historyOf(board, moves), [board, moves]);
  if (view === 'lines') return <Lines {...props} history={history} />;
  if (view === 'story') return <Story onRead={onRead} board={board} history={history} />;
  return <Crowd {...props} />;
}
