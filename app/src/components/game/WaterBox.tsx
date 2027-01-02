import { useId, useImperativeHandle, useMemo, useRef, useState, type RefObject } from 'react';
import { ACTIONS } from '../../lib/actions';
import { bankMixOf } from '../../lib/bankMix';
import type { Board, GameState, Move } from '../../lib/board';
import { isOver } from '../../lib/ground';
import { canDo, priceOf } from '../../lib/prices';
import { profiles } from '../../lib/waterBudget';
import { LearnMore } from './LearnMore';
import { outlook, repairNews, skies, stores, waterName, waterPreview, waterShape, type Flow } from '../../lib/waterView';

export type WaterLink = { forecast: ReturnType<typeof outlook>; reveal: RefObject<(() => void) | null> };

type Props = { board: Board; state: GameState; onMove: (move: Move) => void };

function Arrow({ x, y, angle, value, label, color = '#0369a1' }: {
  x: number; y: number; angle: number; value: number; label: string; color?: string;
}) {
  if (!value) return null;
  return <g transform={`translate(${x} ${y})`} fill={color}>
    <path transform={`rotate(${angle})`} d="M-15 -3H4V-8L16 0 4 8V3H-15Z" />
    <text y={angle === 0 ? -13 : 4} x={angle === 0 ? 0 : angle > 0 ? -29 : 25} fontWeight="700">{label} {value}</text>
  </g>;
}

/** The outline of what holds the water: soil under the plants, a bed between banks, or a wide shallow bowl */
const BEDS = {
  soil: 'M95 33H225Q234 33 234 42V89Q234 98 225 98H95Q86 98 86 89V42Q86 33 95 33Z',
  creek: 'M86 33C108 36 98 98 130 98H190C222 98 212 36 234 33Z',
  marsh: 'M78 33C88 78 104 98 128 98H192C216 98 232 78 242 33Z',
  pond: 'M78 33C82 84 96 98 124 98H196C224 98 238 84 242 33Z',
  reef: 'M78 33L88 98H232L242 33Z',
};

function Life({ shape }: { shape: keyof typeof BEDS }) {
  if (shape === 'soil') return null;
  if (shape === 'creek') return <g fill="none" stroke="#e0f2fe" strokeWidth="1.5">
    {[0, 1].map(i => <path key={i} d={`M${134 + i * 32} 91q5 -4 10 0t10 0`} />)}
  </g>;
  if (shape === 'marsh') return <g>{[90, 98, 222, 230].map((x, i) => <g key={x} transform={`translate(${x} ${60 - (i % 2) * 4})`}>
    <path d="M0 0V-22" stroke="#4d7c0f" strokeWidth="2" /><rect x="-2.5" y="-24" width="5" height="10" rx="2.5" fill="#78350f" />
  </g>)}</g>;
  if (shape === 'pond') return <g fill="#3f8f4f">{[104, 216].map(x => <path key={x} transform={`translate(${x} 50)`} d="M0 0L9 -2A9 4 0 1 1 5 -4Z" />)}</g>;
  return <g fill="#e7e5e4" stroke="#78716c">{[108, 122, 198, 212].map((x, i) => <ellipse key={x} cx={x} cy={91 - (i % 2) * 4} rx="8" ry="4.5" />)}</g>;
}

/** A cross section of the store now. Flow arrows describe the coming End. */
function Section({ board, state, flow }: Omit<Props, 'onMove'> & { flow: Flow }) {
  const { stored, leak } = state.store!;
  const p = profiles[board.setting.id];
  const slots = Math.max(stored, flow.limit, p.capacity);
  const high = 48 / slots;
  const dam = p.basin || state.long?.damUntil !== undefined;
  const shape = waterShape(board, stored);
  const isWooded = ['woods', 'shady_woods'].includes(board.setting.id);
  const bankMix = board.chapters?.[0]?.goals.some(goal => goal.kind === 'bank_mix') ? bankMixOf(state.patch) : null;
  const clip = useId();
  return (
    <svg viewBox="0 0 320 100" aria-hidden="true" className="w-full max-w-sm mx-auto" fontSize="11" textAnchor="middle">
      <path fill="#d8effb" d="M0 0H320V100H0Z" />
      <circle cx="286" cy="21" r="11" fill="#f9ce6b" />
      <path fill="#b4d7ca" d="M0 35Q28 12 71 35T162 38T255 37T320 33V85H0Z" />
      <path fill="#78a577" d="M0 47Q48 29 90 43L126 50H209Q266 25 320 44V100H0Z" />
      <path fill="#926444" d="M0 50Q52 36 98 50H220Q256 34 320 48V100H0Z" />
      <path fill="#75492f" d="M0 78Q52 66 99 79H217Q258 63 320 78V100H0Z" />
      {!bankMix && [12, 73, 253, 299].map(x => <g key={x} transform={`translate(${x} 43)`}>
        {isWooded ? <path d="M0 0V-8H-8L2 -28L12 -8H4V0Z" fill="#2f6340" />
          : <path d="M0 0Q-3 -16 -9 -19Q-5 -18 0 -10L3 -23L4 -10L12 -17L5 0" fill="#417548" />}
        <path d="M2 2L0 12L6 21M0 12L-6 17" stroke="#e1b987" fill="none" />
      </g>)}
      {bankMix && <g stroke="#e1b987" fill="none" strokeWidth="1.5">
        {bankMix.rush && <g><path d="M75 48l-4 23m4-23 4 25m-4-25-10 18m10-18 10 18" /><path d="M75 48v-15m0 15-6-12m6 12 6-14" stroke="#417548" strokeWidth="2" /></g>}
        {bankMix.shrub && <g><path d="M253 48l-8 22m8-22 8 22m-8-22v28" /><path d="M242 45q0-12 11-12t11 12Z" fill="#548446" stroke="#417548" /></g>}
        {bankMix.tree && <g><path d="M297 48l-13 29m13-29 12 30m-12-30v37" /><path d="M294 48V29h6v19" stroke="#69432b" strokeWidth="5" /><circle cx="297" cy="24" r="13" fill="#346b3e" stroke="#346b3e" /></g>}
      </g>}
      <clipPath id={clip}><path d={BEDS[shape]} /></clipPath>
      <path d={BEDS[shape]} fill="#fff7e7" />
      <g clipPath={`url(#${clip})`}>
        {Array.from({ length: slots }, (_, i) => <rect key={i} x="76" y={94 - high * (i + 1)} width="168"
          height={high - 1.5 + (i ? 0 : 5)} fill={i < stored ? '#2998d0' : i >= flow.limit ? '#a77852' : '#d4c1a2'} />)}
      </g>
      <Life shape={shape} />
      <rect x="111" y="55" width="98" height="28" rx="14" fill="#103b54" />
      <text x="160" y="74" fill="white" fontSize="15" fontWeight="700">{stored}{stored > flow.limit ? ' · max ' : ' of '}{flow.limit}</text>
      {dam && <g>
        {[0, 1, 2, 3].map(i => <rect key={i} x={219 + i} y={87 - i * 12} width="21" height="11" rx="4" fill="#ae7440" stroke="#623e24" />)}
        {leak > 0 && <path d="M227 51l7 9 -6 9 14 4 7 10" fill="none" stroke="#83d8ff" strokeWidth="4" />}
      </g>}
      <text x="6" y="14" textAnchor="start" fontWeight="700" fill="#0c4a6e">{waterName(board, stored)}</text>
      <Arrow x={129} y={18} angle={90} label="Rain" value={flow.rain} />
      <Arrow x={189} y={18} angle={-90} label="Air" value={flow.air} color="#86500b" />
      <Arrow x={47} y={78} angle={0} label={p.tide ? 'Tide in' : 'In'} value={flow.left} color="white" />
      <Arrow x={278} y={78} angle={0} label={p.tide ? "Tide out" : "Out"} value={flow.out} color="white" />
    </svg>
  );
}

function result(flow: Flow, stored: number) {
  const change = flow.next.stored - stored;
  const why = change > 0 ? 'more arrives than leaves' : change < 0
    ? flow.release ? 'the outlet lets water through' : flow.leak ? 'the dam leaks' : flow.air ? 'water evaporates' : 'water spills over'
    : flow.rain + flow.left ? 'inflow balances losses' : 'no water moves';
  return `Ends at ${flow.next.stored} of ${flow.limit} because ${why}.`;
}

export function WaterBox({ board, state, onMove, water }: Props & { water?: WaterLink }) {
  const toggle = useRef<HTMLButtonElement>(null);
  const { flows, losses, empty, warn, level, delta, label } = useMemo(
    () => water?.forecast ?? outlook(board, state), [board, state, water?.forecast]);
  const [flow] = flows;
  const { stored, hollow, leak, crest, target } = state.store!;
  const { basin, tide, stream } = profiles[board.setting.id];
  const bankMix = board.chapters?.[0]?.goals.some(goal => goal.kind === 'bank_mix') ? bankMixOf(state.patch) : null;
  const [choice, setChoice] = useState<{ turn: number; open: boolean; warned: boolean }>();
  const open = choice?.turn === state.turn && (!warn || choice.warned) ? choice.open : state.turn === 0 || !!warn;
  useImperativeHandle(water?.reveal, () => () => {
    setChoice({ turn: state.turn, warned: warn, open: true });
    toggle.current?.focus({ preventScroll: true });
    toggle.current?.scrollIntoView({ block: 'start' });
  }, [state.turn, warn]);
  const jobs = isOver(state) ? [] : (['mend', 'build', 'outlet', 'drain', 'close'] as const).flatMap(type => {
    const move = { type };
    const preview = waterPreview(board, state, move);
    if (!preview) return [];
    const { name } = ACTIONS[type];
    return [{ move, preview, name: typeof name === 'string' ? name : name(board), price: priceOf(board, state, move) }];
  });
  return <div className={`mb-1.5 overflow-hidden rounded-xl border text-xs text-sky-950 ${warn ? 'border-amber-400 bg-amber-50' : 'border-sky-200 bg-sky-50'}`}>
    <div className="flex items-center pr-3">
      <button ref={toggle} type="button" aria-expanded={open} onClick={() => setChoice({ turn: state.turn, warned: !!warn, open: !open })}
        className="flex min-h-10 scroll-mt-44 flex-1 items-center justify-between pl-3 pr-1 font-semibold">
        <span><span className="sr-only">Water · </span><span aria-hidden="true">{skies[flow.sky][2]} </span>{skies[flow.sky][0]} · {label}</span>
        <span className="tabular-nums">{warn && '⚠ '}{level} · {delta > 0 ? '+' : ''}{delta || 'No change'} <span aria-hidden="true">{open ? '▴' : '▾'}</span></span>
      </button>
      {board.firstStoryCreek || board.fishingPond ? <LearnMore lesson="flood" gameFirst
        gameText="Read the level as water stored out of what fits. At the end of a turn, rain and incoming water add to it; evaporation and water running out take away from it." />
        : <LearnMore lesson="dam" gameFirst>
        <p>Read the level as water stored out of what fits. At End, rain and incoming water add to it. Evaporation and water running out take away from it.</p>
        <p>At the beaver pond, 4 or 3 means pond, 2 marsh, 1 wet meadow and 0 meadow. Species that need deeper water may leave as it falls.</p>
        <ul className="list-disc pl-5">
          <li>Open outlet lets water above marsh level run out at End. Let some water out sets the outlet one step lower than the water or its current limit, whichever is lower.</li>
          <li>Close outlet lets rain refill the pond up to the dam’s limit.</li>
          <li>Mend the dam seals a leak. A leak lowers the limit by one step. Build the dam higher restores one step of lost height, up to four. Neither adds water by itself.</li>
          <li>On a creek, the level is the water its bed and banks hold. Build or renew a dam to hold more.</li>
          <li>Dig a pond for a hollow that fills from incoming water. Mulch around plants to stop evaporation on the first turn of every drought.</li>
        </ul>
        </LearnMore>}
    </div>
    {open && <>
      <div className="grid grid-cols-3 border-t border-sky-100 bg-white/80 py-1 text-center">
        {flows.map((f, i) => <span key={i}>{i ? '+' + i : 'Now'} {skies[f.sky][2]} {skies[f.sky][0]}</span>)}
      </div>
      <Section board={board} state={state} flow={flow} />
      <div className="space-y-1 px-3 py-2">
        {bankMix && <p>Bank roots: {Object.values(bankMix).filter(Boolean).length} of 3 plant groups growing. {Object.values(bankMix).every(Boolean) ? 'The bank has a mix of roots.' : 'The bank is still partly bare.'}</p>}
        <p className="font-medium">{result(flow, stored)}</p>
        {basin && <>
          <p>{leak ? 'The dam leaks. Mend it to hold more water.' : crest < profiles[board.setting.id].capacity ? 'The dam is lower but does not leak. Build it higher to hold more water.' : 'Dam is sound. You can mend it once it leaks.'} {repairNews(board, state)}</p>
          <p>Dam height {crest} · Outlet {target ?? 'closed'}</p>
        </>}
        {state.long?.damUntil !== undefined && <p>Creek dam · {state.long.damUntil - state.turn} turns left</p>}
        {state.long?.hasPond && <p>Hollow {hollow}/2 → {flow.next.hollow}/2 · Soil {stored - hollow} → {flow.next.stored - flow.next.hollow}</p>}
        {empty >= 0 && <p className="font-semibold text-amber-900">Soil empty {empty === 0 ? 'at the end of this turn' : 'after turn ' + (state.turn + empty + 1)}. Growth slows.</p>}
        {losses.map(l => <p key={l.turn + l.name} className="font-semibold text-rose-800">At risk on turn {l.turn} · {l.name}</p>)}
        {stream && flow.spill >= 2 && <p>Water spills over the banks.</p>}
        <details>
          <summary className="cursor-pointer py-1 font-semibold text-sky-800">How this works</summary>
          <p>{board.fishingPond ? 'Inlet' : stores[board.setting.id]} · {stored} stored + {flow.rain} rain + {flow.left} in − {flow.air} evaporation − {flow.out} out = {flow.next.stored}.</p>
          <p>{tide ? `High water ${stored + flow.left + flow.rain} before ebb. ` : ''}{flow.out - flow.spill - flow.leak - flow.release} {tide ? 'ebb' : 'downstream'}, {flow.spill} spill, {flow.leak} leak, {flow.release} through the outlet.</p>
          <p>Forecasts assume no further work. The second empty turn in a row can cost wet plants.</p>
        </details>
        {jobs.map(({ move, price, name, preview }) => <button key={move.type} disabled={!canDo(board, state, move)}
          className="block w-full rounded-lg border border-sky-200 bg-white px-2 py-1 text-left enabled:hover:bg-sky-100 disabled:text-stone-500"
          onClick={() => onMove(move)}>
          <strong>{preview.result}</strong><br />{name} · {price} effort · {preview.numbers}
        </button>)}
      </div>
    </>}
  </div>;
}
