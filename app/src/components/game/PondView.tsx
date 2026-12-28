import { ACTIONS, actionsNow } from '../../lib/actions';
import { BEAVERS_DAM, canDo, damBuilders, type Board, type GameState, type Move } from '../../lib/game';
import { limitOf, pondTurn, workOn, workPrices, type Dam } from '../../lib/pondWeather';
import { WATER } from '../../lib/water';
import { ActionList } from './ActionList';
import { LearnMore } from './LearnMore';

const jobs = ['mend', 'build', 'outlet', 'close'] as const;
const icons = { wet: '🌧️', steady: '🌤️', dry: '☀️' };
const words = { wet: 'Rain', steady: 'Steady', dry: 'Dry' };
const height = (level: number) => 102 - 20 * level;

function Basin({ water, dam, sky }: { water: number; dam: Dam; sky: string }) {
  return <svg aria-hidden="true" viewBox="0 0 320 116" className="w-full">
    <rect width="320" height="116" fill={sky === 'wet' ? '#c7dee6' : '#e1f3fc'} />
    {sky === 'dry' && <circle cx="53" cy="26" r="16" fill="#ffbd48" />}
    <path fill="#8eb5a0" d="M0 30 Q40 16 120 47 T255 39 L320 18 V116 H0Z" />
    <path fill="#3e795f" d="M0 21 L36 51 Q120 29 202 62 L320 38 V116 H0Z" />
    <path fill="#87603e" d="M0 38 L63 102 H216 L279 73 L320 76 V116 H0Z" />
    <path fill="#9abc55" d="M0 33 L65 101 H214 L275 69 L320 70 V78 L280 80 L217 108 H60 L0 48Z" />
    {water > 0 && <>
      <path d={`M${64 - water * 20} ${height(water)} H212 V102 H64Z`} fill="#167fa7" />
      <path d={`M${64 - water * 20} ${height(water)} H212`} stroke="#83eef3" strokeWidth="4" />
      <path d={`M78 ${height(water)+9}h26m9 0h7m26 5h15`} stroke="#adf5ff" strokeWidth="2" />
    </>}
    {Array.from({ length: dam.height }, (_, i) => <g key={i} transform={`translate(${202 + i*3} ${height(i+1)-6})`}>
      <rect width={54-i*6} height="23" rx="8" stroke="#593222" strokeWidth="2" fill="#aa673a" />
      <path d="M6 7h18m-14 7h16" stroke="#723e26" strokeWidth="2" strokeLinecap="round" />
      <circle cx={42-i*6} cy="11" r="8" fill="#f2c380" stroke="#593222" strokeWidth="2" />
    </g>)}
    {!!dam.leak && <g transform={`translate(0 ${height(dam.height-1)-8})`}>
      <path d="M210 -9l12 11 -4 6 23 3" fill="none" stroke="#482a21" strokeWidth="6" />
      <path d="M210 -6l12 8 -4 6 23 3q15 2 29 23" fill="none" stroke="#56d6f7" strokeDasharray={water > limitOf(dam) ? undefined : '4 4'} strokeWidth="4" />
    </g>}
    {dam.outlet && <g><path stroke="#36485c" strokeWidth="12" d="M203 61h57" /><path stroke="#83eef3" strokeWidth="6" fill="none" d={water > 2 ? 'M203 61h57q17 0 24 19' : 'M203 61h57'} /></g>}
    {sky === 'wet' && Array.from({ length: 19 }, (_, i) => <path key={i} stroke="#418ca8" strokeWidth="2" d={`M${i*17} ${3+i%3*8}l-4 10`} />)}
  </svg>;
}

export function PondView({ board, state, onMove }: { board: Board; state: GameState; onMove: (move: Move) => void }) {
  const { water, dam } = state;
  if (!dam || water === undefined) return null;
  const builders = damBuilders(board, state);
  const predict = (d: Dam) => pondTurn(board.seed, state.turn, water, d, builders >= BEAVERS_DAM);
  const f = predict(dam);
  const reason = f.repaired ? 'Beavers repair the dam' : dam.outlet && limitOf(dam) === 2 ? 'The open outlet caps the water at marsh height'
    : dam.leak ? 'A leak limits storage to ' + limitOf(dam) + '/3' : 'The dam can hold ' + limitOf(dam) + '/3';
  const change = f.direction === 'spills' ? 'spills over' : f.direction;
  const drySpell = f.now === 'dry' && limitOf(dam) === 3 && !f.repaired && f.direction === 'falls';
  const sky = f.now === 'wet' ? 'rain' : f.now === 'dry' ? 'dry weather' : 'steady weather';
  const available = jobs.filter(type => workOn(dam, type));
  return <section aria-label="Weather and dams" className="mb-2 overflow-hidden rounded-xl border border-sky-200 bg-white text-sm text-slate-800">
    <div className="grid grid-cols-3 divide-x divide-sky-200 bg-sky-50 py-2 text-center">
      {[f.now, ...f.later].map((s, i) => <div key={i}>
        <span className="block text-xs">{['Now', 'Next turn', 'In two turns'][i]}</span>
        <strong><span aria-hidden="true">{icons[s as keyof typeof icons]}</span> {words[s as keyof typeof words]}</strong>
      </div>)}
    </div>
    <Basin water={water} dam={dam} sky={f.now} />
    <div className="space-y-2 p-3">
      <div className="flex items-center justify-between"><strong>{WATER[water].name} · {water}/3</strong>
        <LearnMore lesson="dam"><ActionList title="What you can do" actions={actionsNow(board, state, [...jobs], available.map(type => ({ type })), [])} /></LearnMore>
      </div>
      <p className="text-xs">Dam height {dam.height}/3 · {dam.leak ? 'Leak' : 'No leak'} · Outlet {dam.outlet ? 'open' : 'closed'}<br />Holds {limitOf(dam)}/3 · Beavers {builders}/{BEAVERS_DAM}</p>
      <p className="font-medium">{drySpell ? 'Only the first dry turn is buffered, so the water falls' : reason + ', so with ' + sky + ' the water ' + change} and ends at {WATER[f.level].name} ({f.level}/3).</p>
      {available.map(type => {
        const after = workOn(dam, type)!;
        const result = predict(after);
        return <button key={type} disabled={!canDo(board, state, { type })} onClick={() => onMove({ type })}
          className="block w-full rounded-lg border border-emerald-700 px-3 py-2 text-left text-emerald-900 disabled:border-stone-300 disabled:text-stone-500">
          <strong>{String(ACTIONS[type].name)} · {workPrices[type]} effort</strong>
          <span className="block text-xs">Holds {limitOf(after)}/3 · Ends at {WATER[result.level].name} ({result.level}/3)</span>
        </button>;
      })}
    </div>
  </section>;
}
