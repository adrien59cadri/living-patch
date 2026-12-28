import { TrialButton } from '../components/game/TrialButton';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { alive, count, crews, deal, finish, move, year, type Side } from '../lib/reef';

const sides = [0, 1] as const;
const names = ['Reef A', 'Reef B'];
const button = 'block w-full rounded-lg bg-teal-800 py-2 font-medium text-white disabled:opacity-40';
const fresh = () => deal(String(Math.random()));

export default function ReefPage() {
  const { preferences } = useUserPreferences();
  const [t, set] = useState(fresh);
  if (!preferences.betaReef) return <p>Two reefs, one boat is a three-minute trial.<br /><TrialButton trial="betaReef" /></p>;
  const i = t.history.length - 1;
  const end = i === 11;
  const reefs = t.history[i];
  const saved = reefs.filter(alive).length;
  const send = (side: Side) => set(finish(t, side));
  return <main className="mx-auto max-w-lg space-y-3 py-3 text-sm text-stone-800">
    <Link to="/play" className="underline">← Play</Link>
    <h1 className="text-2xl font-bold">Two reefs, one boat</h1>
    <p>Keep at least 16 oysters on each reef by year 11. Work for six years, then send the boat to just one reef for five years.</p>
    <h2 className="rounded-lg bg-sky-100 p-3 text-lg font-bold" aria-live="polite">
      {end ? saved === 2 ? 'Both reefs are alive!' : saved === 1 ? 'One reef is alive' : 'Neither reef survived'
        : i === 6 ? 'Which reef needs the boat for years 7–11?' : 'Year ' + (i + 1) + ' · Crews left ' + crews(t)}
    </h2>
    {end && !t.arrivals.some(Boolean) && <p>No wild young arrived at either reef. One boat could never keep both alive.</p>}
    <div className="grid grid-cols-2 gap-2">
      {sides.map(side => {
        const r = reefs[side];
        const jobs = t.moves.filter(m => m.side === side);
        return <section key={side} aria-label={names[side]} className="space-y-2 rounded-xl border border-teal-200 bg-teal-50 p-2">
          <h3 className="text-lg font-bold">{names[side]}</h3>
          <div aria-hidden="true" className="overflow-hidden whitespace-nowrap rounded bg-sky-200 text-center text-xs">{'🦪'.repeat(Math.floor(r.shell))}</div>
          <p>Shell {Math.floor(r.shell)} / 10</p>
          {end ? <p><strong>{count(r)} oysters</strong><br/>{t.arrivals[side] ? 'Wild young arrive' : 'No wild arrivals'}</p> : <>
            {i === 6 ? <button className={button} onClick={() => send(side)}>Send here</button> : <>
              <button className={button} disabled={crews(t) < 2} onClick={() => set(move(t, side, 'boat'))}>Boat · 2</button>
              <button className={button} disabled={!crews(t)} onClick={() => set(move(t, side, 'shell'))}>Lay shell · 1</button>
              <button className={button} disabled={!i || !crews(t) || jobs.some(m => m.work === 'survey')} onClick={() => set(move(t, side, 'survey'))}>Survey · 1</button>
              <p>{jobs.map(m => m.work).join(' + ')}</p>
            </>}
            {!!r.brought && <p className="text-blue-800">⚓ Boat last year</p>}
            {t.notes.filter(n => n.side === side).map(n => <p key={n.year} className="rounded bg-white p-1">
              Y{n.year} · {n.grown} grown<br/>
              {n.origin === 'wild' ? <strong className="text-teal-800">★ {n.young} wild</strong> : n.origin === 'unknown' ?
                <span className="text-amber-900">? {n.young} young</span> : 'Under 4 young'}
            </p>)}
          </>}
        </section>;
      })}
    </div>
    {i < 6 && <button className={button} disabled={!!crews(t)} onClick={() => set(year(t))}>End year {i + 1}</button>}
    {!end ? <p>Shell wears away. Lay more to make room for young. The ⚓ boat brings up to 14. Survey last year for ★ wild young. Under four could mean a bad year. After a boat, origin is unknown (?). Wait a year and check again.</p> : <>
      <p>Each row shows total oysters, ⚓ brought and ★ wild young. Totals include grown oysters and round down separately.</p>
      <table className="w-full text-center tabular-nums">
        <thead><tr><th>Year</th><th>Reef A</th><th>Reef B</th></tr></thead>
        <tbody>{t.history.slice(1).map((pair, j) => <tr key={j} className="odd:bg-sky-50"><th>{j + 1}</th>
          {pair.map((r, k) => <td key={k}>{count(r)} <span className="text-blue-800">⚓{Math.floor(r.brought)}</span> <span className="text-teal-800">★{Math.floor(r.wild)}</span></td>)}</tr>)}</tbody>
      </table>
      <button className={button} onClick={() => set(fresh())}>Play again</button>
    </>}
    <p>These reefs and numbers are invented. <Link className="underline" to="/real?place=Oyster%20reef">See real reefs in New York Harbor</Link></p>
  </main>;
}
