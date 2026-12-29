import type { Snapshot } from '../../lib/turns';
import { WATER } from '../../lib/water';

import { skies, stores, waterName } from '../../lib/waterView';
import type { Board } from '../../lib/board';

export function WaterGraph({ board, shown, x }: { board: Board; shown: Snapshot[]; x: (i: number) => number }) {
  const rows = shown.flatMap(s => s.water ? [{ ...s.water, turn: s.turn + 1 }] : []);
  if (!rows.length) return null;
  const budget = rows[0].limit !== undefined;
  const top = budget ? Math.max(1, ...rows.flatMap(r => [r.level, r.limit ?? 0])) : WATER.length - 1;
  const y = (level: number) => 63 - 54 * level / top;
  const label = (n: number) => budget ? n + ' · ' + waterName(board, n) : WATER[n].name;
  const points = (key: 'level' | 'limit') => rows.map((r, i) => [x(i), y(r[key]!)]).join(' ');
  return (
    <div className="mx-3 my-2 rounded-lg bg-sky-50 py-2 text-xs text-stone-800">
      <p className="px-2 font-semibold text-sky-800">Water {budget && <span className="text-stone-700"> · {stores[board.setting.id]} · – – Limit</span>}</p>
      <div aria-hidden="true" className="mr-12 flex items-start justify-end gap-2">
        <div className="text-right leading-[18px]">
          {budget ? <><div>{top}</div><div className="mt-9">0</div></> : WATER.map(w => <div key={w.name}>{w.name}</div>).reverse()}
        </div>
        <svg width="120" height={budget ? 96 : 82} className="shrink-0">
          {Array.from({ length: top + 1 }, (_, i) => <path key={i} d={`M4 ${y(i)}h112`} stroke="#cbd5e1" />)}
          <polyline points={points('level')} fill="none" stroke="#0284c7" strokeWidth="3" strokeLinejoin="round" />
          {budget && <polyline points={points('limit')} fill="none" stroke="#292524" strokeDasharray="3 2" strokeWidth="1.5" />}
          {rows.map((r, i) => (
            <g key={r.turn} transform={`translate(${x(i)},0)`}>
              <circle cy={y(r.level)} r="2" fill="#0369a1" />
              {r.limit !== undefined && <circle cy={y(r.limit)} r="1" />}
              {r.events.length > 0 && <path d="M0 71l4 8h-8z" fill="#9f1239" />}
              {r.sky && <rect x="-2" y="84" width="4" height="10" fill={skies[r.sky][1]} />}
            </g>
          ))}
        </svg>
      </div>
      {budget && <p className="flex flex-wrap gap-3 px-2">{Object.values(skies).map(([name, color]) => <span key={name} style={{ color }}>▮ {name}</span>)}</p>}
      <details className="px-2">
        <summary className="cursor-pointer py-1 font-medium">By turn {rows.some(r => r.events.length) && <span className="text-rose-800"> · ▲ Water events</span>}</summary>
        <ol>{rows.map(r => (
          <li key={r.turn} className="border-t border-sky-100 py-1">
            <strong>{r.turn} · {label(r.level)}</strong>
            {r.sky && r.limit !== undefined && <> · {skies[r.sky][0]} · Limit {r.limit}</>}
            {r.events.map((event, i) => <div key={i} className="text-rose-800">▲ {event}</div>)}
          </li>
        ))}</ol>
      </details>
    </div>
  );
}
