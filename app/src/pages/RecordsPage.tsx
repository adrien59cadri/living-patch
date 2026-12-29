import { useUserPreferences } from '../hooks/useUserPreferences';
import { Link } from 'react-router-dom';
import { Crumbs } from '../components/game/Crumbs';
import { useDataset } from '../hooks/useDataset';
import { LONG_RULES } from '../lib/rules';
import { lastPath } from '../lib/playPaths';
import { LEVELS } from '../lib/level';
import { ALL_FIRSTS, readRecords } from '../lib/recordStore';
import type { PatchRecord } from '../lib/recordStore';
import { REGIONS } from '../../../pack-tools/lib/vocabulary';
import type { Region } from '../../../pack-tools/lib/vocabulary';

const MEDALS = ['🥇', '🥈', '🥉'];
/** The older rules are named, as their scores don't quite compare */
const madeUnder = (rules: number) => (rules === LONG_RULES ? '' : ` · older rules (${rules})`);

function Row({ rank, points, title, about }: { rank: number; points: number; title: string; about: string }) {
  return (
    <li className="flex items-baseline gap-2 py-2">
      <span className="w-6 shrink-0 text-center">{MEDALS[rank] ?? rank + 1}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-stone-900">{title}</span>
        <span className="block text-xs text-stone-600">{about}</span>
      </span>
      <strong className="shrink-0 tabular-nums text-emerald-800">{points}</strong>
    </li>
  );
}
const aboutPatch = ({ isWild, isSlow, level, species, turn, chapter, rules, day }: PatchRecord) =>
  [isWild ? 'Let them come' : 'Long game', `${species} species`, `turn ${turn}`, `chapter ${chapter}`, level !== 'usual' && LEVELS[level].name, isSlow && 'slower pace', day].filter(Boolean).join(' · ') + madeUnder(rules);

/** High scores and firsts, which stay when patches and the map are started over */
export default function RecordsPage() {
  const { decks } = useDataset();
  const { patches, maps, firsts } = readRecords();
  const { preferences } = useUserPreferences();
  const visible = ALL_FIRSTS.filter(f => f.id !== 'valley' || preferences.betaValley || firsts.valley);
  const placeOf = (id: string) => decks.find(d => d.id === id)?.name ?? id.replaceAll('_', ' ');
  const places = [...new Set(patches.map(p => p.place))];
  const card = 'rounded-lg border border-stone-200 bg-white p-4';
  return (
    <div className="space-y-4 text-sm text-stone-700">
      <div>
        <Crumbs />
        <h1 className="text-2xl font-bold text-stone-800">Achievements</h1>
        <p className="mt-1">Your best patches and maps, and what you did for the first time. They stay when you start a patch or the map over. You can clear them in <Link to="/settings" className="text-emerald-700 underline">Settings</Link>.</p>
        <p className="mt-1"><Link to={lastPath(decks)} className="inline-block py-1 font-medium text-emerald-700 underline">Back to the game</Link> <span aria-hidden="true">·</span> <Link to="/play/world" className="inline-block py-1 font-medium text-emerald-700 underline">Map of places</Link></p>
      </div>

      <section aria-label="Firsts" className={card}>
        <h2 className="text-lg font-semibold text-stone-900">Firsts: {Object.keys(firsts).length} of {visible.length}</h2>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {visible.map(({ id, icon, name, how }) => (
            <li key={id} className={`flex items-center gap-3 rounded-lg border p-2 ${firsts[id] ? 'border-emerald-700 bg-emerald-50' : 'border-dashed border-stone-400'}`}>
              <span aria-hidden="true" className={`text-2xl ${firsts[id] ? '' : 'opacity-50 grayscale'}`}>{icon}</span>
              <span><strong className="block text-stone-900">{name}</strong><span className="block text-xs">{how}{firsts[id] ? ` · ${firsts[id]}` : ''}</span></span>
              <span className="sr-only">{firsts[id] ? 'Done' : 'Not yet'}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Best maps" className={card}>
        <h2 className="text-lg font-semibold text-stone-900">Best maps</h2>
        {maps.length === 0 ? <p className="mt-1">The points of all your patches on one map count together, once a patch is past its first chapter. Open the map to have them counted.</p> : (
          <ol className="divide-y divide-stone-200">
            {maps.map((m, i) => (
              <Row key={m.map} rank={i} points={m.points} title={REGIONS[m.map.split('/')[0] as Region]?.label ?? m.map}
                about={`${m.places} ${m.places === 1 ? 'place' : 'places'} · ${m.species} species · ${m.day}${madeUnder(m.rules)}`} />
            ))}
          </ol>
        )}
      </section>

      <section aria-label="Best patches" className={card}>
        <h2 className="text-lg font-semibold text-stone-900">Best patches</h2>
        {places.length === 0 ? <p className="mt-1">A long game gets on this list once its first chapter is complete.</p> : places.map(place => (
          <div key={place} className="mt-3">
            <h3 className="font-semibold text-stone-900">{placeOf(place)}</h3>
            <ol className="divide-y divide-stone-200">
              {patches.filter(p => p.place === place).map((p, i) => <Row key={p.game} rank={i} points={p.points} title={p.isWild ? 'Let them come' : 'Long game'} about={aboutPatch(p).replace(/^[^·]+· /, '')} />)}
            </ol>
          </div>
        ))}
      </section>
    </div>
  );
}
