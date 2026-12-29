import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { REGIONS } from '../../../../pack-tools/lib/vocabulary';
import type { Deck, Path, Planned } from '../../types';
import { isFinished, isOver, LAST_CHAPTER } from '../../lib/ground';
import { canHelp } from '../../lib/nursery';
import { totalOf } from '../../lib/score';
import { restartWorld, begunPlaces, readOpen, startedLong, worldLevel, worldPlaces } from '../../lib/gameStorage';
import { featuresOfMap } from '../../lib/features';
import { LEVELS } from '../../lib/level';
import type { Patch } from '../../lib/patches';
import { useUserPreferences } from '../../hooks/useUserPreferences';
import { openPlaces } from '../../lib/opening';
import { mapPath } from '../../lib/playPaths';
import { listed } from '../../lib/points';
import { Crumbs } from './Crumbs';

export function Restart({ decks, region, onReset }: { decks: Deck[]; region?: Deck['region']; onReset: () => void }) {
  const [stage, setStage] = useState<'idle' | 'asking' | 'done'>('idle');
  const places = decks.filter(d => !region || d.region === region).map(d => d.id);
  const names = worldPlaces().filter(id => !region || places.includes(id)).map(id => decks.find(d => d.id === id)?.name ?? id);
  const label = region ? 'Restart this map' : 'Restart the world';
  const scope = region ? REGIONS[region].label : 'all regions, including disabled maps';
  return (
    <section aria-label={label} className="rounded-xl border border-stone-200 bg-white p-4">
      {stage === 'asking' ? <>
        <p role="alert"><strong>Restart {scope}?</strong> {names.length > 0 && <>This deletes your Let them come games in {listed(names, Infinity)}. </>}
          Streams, ladders, corridors and lessons reset here. This cannot be undone.</p>
        <p className="mt-2">{region && 'Other regions stay as they are. '}You keep standalone Long games, daily patches, campaigns, achievements and your Life List.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="rounded-lg bg-stone-100 px-4 py-2 font-medium" onClick={() => setStage('idle')}>Keep my patches</button>
          <button className="rounded-lg bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800" onClick={() => {
            restartWorld(region ? { region, places } : undefined);
            setStage('done');
            onReset();
          }}>Confirm restart</button>
        </div>
      </> : stage === 'done' ? <p role="status">{region ? 'Map' : 'World'} restarted.</p> : <button className="font-medium text-red-800 underline" onClick={() => setStage('asking')}>{label}</button>}
    </section>
  );
}

interface Props {
  decks: Deck[];
  patches: Map<string, Patch[]>;
  planned: Planned[];
  paths: Path[];
  opened: string[];
  addPack: ReactNode;
  onReset: () => void;
}

export function WorldOverview({ decks, patches, planned, paths, opened, addPack, onReset }: Props) {
  const started = new Set(startedLong());
  const level = worldLevel();
  const { preferences } = useUserPreferences();
  const met = featuresOfMap(decks.filter(d => begunPlaces([d.id]).length > 0));
  const maps = [...new Set([...decks, ...planned].map(d => d.region))].map(region => {
    const places = decks.filter(d => d.region === region);
    const begun = places.filter(d => started.has(`${d.id}/wild`));
    const active = begun.flatMap(d => patches.get(d.id)?.filter(p => p.board.animalsCome) ?? []);
    const chapters = active.reduce((n, { state }) => n + Math.min(LAST_CHAPTER, (state.long?.chapter ?? 1) - 1 + Number(isOver(state))), 0);
    const finished = active.filter(p => isFinished(p.state)).length;
    const rivers = paths.flatMap(p => p.opens && places.some(d => d.id === p.opens!.to) ? [p.opens.to] : []);
    const future = planned.filter(p => p.region === region);
    const points = active.filter(p => canHelp(p.state)).reduce((n, p) => n + totalOf(p.board, p.state), 0);
    const ids = places.map(d => d.id);
    const waiting = preferences.allPlaces ? 0 : ids.length - openPlaces(places, readOpen({ region, places: ids }), begunPlaces(ids)).length;
    const special = featuresOfMap(places);
    return { region, special, places, waiting, begun, active, chapters, finished, rivers, future, points };
  });
  return (
    <div className="space-y-4 text-sm text-stone-700">
      <Crumbs />
      <header className="rounded-2xl bg-emerald-900 px-5 py-5 text-white">
        <h1 className="text-2xl font-bold">Your world</h1>
        <p className="mt-1 text-emerald-50">Choose a region to tend a patch or see what connects its neighbors.</p>
        <p className="mt-4"><strong className="text-xl">{maps.reduce((sum, m) => sum + m.points, 0)} points</strong> · from Let them come patches past chapter one</p>
        {level && <p className="mt-1 text-emerald-50">{LEVELS[level].icon} Difficulty: {LEVELS[level].name}</p>}
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {maps.map(({ region, special, places, waiting, begun, active, chapters, finished, rivers, future, points }) => (
          <Link key={region} to={mapPath(region)} className="rounded-2xl border border-stone-200 bg-white p-5 text-stone-700 no-underline hover:border-emerald-600">
            <h2 className="flex justify-between gap-2 text-lg font-bold text-emerald-800">{REGIONS[region].label}<span aria-hidden="true">→</span></h2>
            {places.length > 0 && <>
            <p className="mt-2 font-medium">{begun.length} of {places.length} {places.length === 1 ? 'place' : 'places'} started{finished > 0 && ` · ✓ ${finished} finished`}{waiting > 0 && ` · ${waiting} not open yet`}</p>
            <progress aria-label="Places started" className="my-2 h-2 w-full accent-emerald-700" value={begun.length} max={places.length} />
            {active.length < begun.length && <p>Some saves could not be replayed. Their scores are unavailable.</p>}
            <p>{chapters} {chapters === 1 ? 'chapter' : 'chapters'} done · {new Set(active.flatMap(p => p.state.patch)).size} species · {points} points</p>
            <p>{rivers.length ? `${rivers.filter(id => opened.includes(id)).length} of ${rivers.length} river${rivers.length === 1 ? '' : 's'} free` : 'No river barriers'}</p>
            {special.length > 0 && <p>✨ {special.filter(f => met.includes(f)).length} of {special.length} special features met</p>}
            {places.some(d => d.state === 'development') && <p>🚧 Includes places in development</p>}
            </>}
            {future.length > 0 && <p className="mt-3 border-t border-stone-100 pt-3 text-stone-600"><strong>Future ideas</strong> · {future.map(p => p.name).join(', ')}</p>}
          </Link>
        ))}
      </div>
      {addPack}
      <p className="flex gap-4 font-medium text-emerald-800"><Link to="/play/records" className="underline">Achievements</Link><Link to="/real" className="underline">In real life</Link></p>
      <Restart decks={decks} onReset={onReset} />
    </div>
  );
}
