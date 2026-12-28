import { TrialButton } from '../components/game/TrialButton';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { REGIONS } from '../../../pack-tools/lib/vocabulary';
import { Row } from '../components/Row';
import { useDataset } from '../hooks/useDataset';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { readLong } from '../lib/gameStorage';
import { PRACTICE, TODAY, WORLD, gamePath, mapPath } from '../lib/playPaths';
import { dailySeed } from '../lib/random';
import { DAY_WORDS, resumeOf } from '../lib/resume';

const Group = ({ id, title, about, children }: { id: string; title: string; about: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="rounded-2xl border border-stone-200 bg-white px-5 pb-2 pt-4">
    <h2 id={id} className="text-lg font-bold text-stone-900">{title}</h2>
    <p className="text-sm text-stone-600">{about}</p>
    <ul className="mt-1 divide-y divide-stone-200">{children}</ul>
  </section>
);
const LINK = 'inline-block py-1 font-medium text-emerald-700 underline';

/** All the kinds of games, and which of them add up to a world. See docs/game-modes.md */
export default function PlayMenuPage() {
  const { decks, planned } = useDataset();
  const { preferences } = useUserPreferences();
  const [params] = useSearchParams();
  const [resume] = useState(() => resumeOf(decks, dailySeed(new Date())));
  const { long, day, isNew } = resume;

  // The first visit goes straight to the guided patch
  if (isNew || params.has('guide')) return <Navigate to={`${TODAY}${params.has('guide') ? '?guide=1' : ''}`} replace />;

  const regions = [...new Set(decks.map(d => d.region))];
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-stone-800">Build a Patch</h1>
        <p className="mt-1 text-sm text-stone-600">Build a patch of land where every species finds what it needs.</p>
      </div>
      {long && (
        <Link to={gamePath(long.mode, decks.find(d => d.id === long.id))} className="block w-full rounded-lg bg-emerald-700 px-4 py-3 text-center text-sm font-semibold text-white no-underline hover:bg-emerald-800">
          Go on: {long.place}, turn {long.turn}
        </Link>
      )}
      <Group id="single" title="Single patch" about="One patch, for its own sake. You choose the cards.">
        <Row to={TODAY} name="Today's patch">{DAY_WORDS[day]}</Row>
        <Row to="/play/long" name="Long game">One place, for as long as you like</Row>
        <Row to={PRACTICE} name="Practice">A random patch, as short as today's</Row>
      </Group>
      <Group id="world" title="Your world" about="Many patches that help each other. You care for the land, and animals come by themselves.">
        <Row to={WORLD} name="World overview">All regions and their progress</Row>
        {regions.map(region => {
          const places = decks.filter(d => d.region === region);
          const started = places.filter(d => readLong(`${d.id}/wild`)?.moves.length).length;
          const isUnfinished = planned.some(p => p.region === region && p.state === 'in_progress');
          return <Row key={region} to={mapPath(region)} name={`Map of ${REGIONS[region].label}`}>{started} of {places.length} {places.length === 1 ? 'place' : 'places'} started{isUnfinished && ' · in progress'}</Row>;
        })}
      </Group>
      <Group id="trials" title="Try new features" about="Turn trials off again in Settings. Existing games keep their rules.">
        <Row to="/play/reef" name="Two reefs, one boat">A three-minute oyster trial</Row>
        <Row to="/play/story" name="Bring the creek back">A campaign of six missions over one year</Row>
        <li className="py-2 text-sm">
          <p>Rain and leaks change water levels in new Beaver pond games.</p>
          <TrialButton trial="betaWeather" to="/play/long/beaver_pond" label={preferences.betaWeather ? 'Weather and dams' : 'Turn on Weather and dams'} />
        </li>
        <li className="py-2 text-sm">
          <p>Choose a slower pace when starting a new long game. Plants take time to grow.</p>
          <TrialButton trial="betaSlow" to="/play/long" label={preferences.betaSlow ? 'Slower pace' : 'Turn on Slower pace'} />
        </li>
      </Group>
      <p className="text-sm"><Link to="/play/replay" className={LINK}>Watch a replay</Link> · <Link to="/play/records" className={LINK}>Achievements</Link> <span aria-hidden="true">·</span> <Link to="/play/how" className={LINK}>How to play</Link> <span aria-hidden="true">·</span> <Link to="/real" className={LINK}>In real life</Link> <span aria-hidden="true">·</span> <Link to="/settings" className={LINK}>Settings</Link></p>
    </div>
  );
}
