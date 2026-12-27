import { Fragment, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { SmallPhoto } from '../components/SmallPhoto';
import { useDataset } from '../hooks/useDataset';
import { useLifeList } from '../hooks/useLifeList';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { chainOfDay } from '../lib/chainOfDay';
import { saveMode } from '../lib/gameStorage';
import type { Mode } from '../lib/gameStorage';
import { getCommonName } from '../lib/labels';
import { dailySeed } from '../lib/random';
import { resumeOf } from '../lib/resume';

const HOME_REGION = 'northeast_pa';
const MAIN_BUTTON = 'block w-full rounded-lg bg-emerald-700 px-4 py-3 text-center text-sm font-semibold text-white no-underline hover:bg-emerald-800';

/** One line of a door: where it goes, and what is there */
function Row({ to, name, children, onClick }: { to: string; name: string; children: ReactNode; onClick?: () => void }) {
  return (
    <li>
      <Link to={to} onClick={onClick} className="flex items-center justify-between gap-3 py-3 text-stone-800 no-underline hover:text-emerald-800">
        <span>
          <span className="block text-sm font-semibold">{name}</span>
          <span className="block text-sm text-stone-600">{children}</span>
        </span>
        <span aria-hidden="true" className="text-stone-400">›</span>
      </Link>
    </li>
  );
}

function Search() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(text.trim() ? `/species?${new URLSearchParams({ q: text.trim() })}` : '/species');
  };
  return (
    <form role="search" onSubmit={search} className="flex gap-2">
      <input
        type="search"
        value={text}
        onChange={e => setText(e.target.value)}
        aria-label="Find a species"
        placeholder="Oak, robin, bumble bee…"
        className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-3 text-base text-stone-800 placeholder-stone-500"
      />
      <button type="submit" className="rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800">Find</button>
    </form>
  );
}

export default function HomePage() {
  const { species, symbiosis, decks } = useDataset();
  const { entries } = useLifeList();
  const { preferences } = useUserPreferences();
  const [params] = useSearchParams();
  const [today] = useState(() => dailySeed(new Date()));
  const chain = useMemo(() => chainOfDay(species, symbiosis, HOME_REGION, today), [species, symbiosis, today]);
  const { long, day, isNew } = useMemo(() => resumeOf(decks, today, preferences.betaWild), [decks, today, preferences.betaWild]);

  // The species list used to be here, so its filters may be in a link or a bookmark
  if (params.size > 0) return <Navigate to={`/species?${params}`} replace />;

  const play = (mode: Mode) => () => saveMode(mode);
  const dayWords = { new: 'A new puzzle every day, the same for everyone', started: 'You have started it', done: 'Played. Try to beat your score' }[day];

  return (
    <div className="space-y-6">
      <section aria-label="Food chain of the day" className="-mx-4 -mt-6 bg-emerald-900 px-4 py-7 text-white sm:mx-0 sm:mt-0 sm:rounded-2xl sm:px-8">
        <h1 className="text-3xl font-bold leading-tight">Find out what depends on what</h1>
        <p className="mt-2 max-w-prose text-base text-emerald-50">
          Meet the plants and animals around you, and see what each one depends on. Then build a patch of your own.
        </p>
        {chain && (
          <>
            <ol className="mt-6 flex items-start justify-between sm:justify-start sm:gap-3">
              {chain.map((s, i) => (
                <Fragment key={s.id}>
                  {i > 0 && <li aria-hidden="true" className="mt-6 text-lg text-emerald-200 sm:mt-9">→</li>}
                  <li className="w-[4.5rem] sm:w-28">
                    <Link to={`/species/${s.id}`} className="block text-center text-white no-underline hover:underline">
                      <span className="mx-auto block h-[4.5rem] w-[4.5rem] overflow-hidden rounded-full border-2 border-emerald-200 bg-emerald-800 sm:h-24 sm:w-24">
                        <SmallPhoto url={s.image?.url} fallback={<span className="flex h-full items-center justify-center text-2xl">🌿</span>} />
                      </span>
                      <span className="mt-2 block text-xs font-medium leading-4 sm:text-sm">{getCommonName(s.common_name)}</span>
                    </Link>
                  </li>
                </Fragment>
              ))}
            </ol>
            <p className="mt-4 text-sm text-emerald-100">Today's food chain: each one feeds the next. Tap one to read about it.</p>
          </>
        )}
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section aria-labelledby="explore" className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 id="explore" className="text-xl font-bold text-stone-900">Explore</h2>
          <p className="mb-4 mt-1 text-sm text-stone-600">Look up what you saw, and what it lives on.</p>
          <Search />
          <ul className="mt-3 divide-y divide-stone-200">
            <Row to="/species" name="All species">{species.length} plants, animals and fungi, by kind and habitat</Row>
            <Row to="/life-list" name="Your life list">{entries.length > 0 ? `${entries.length} species seen so far` : 'Keep track of what you have seen'}</Row>
            <Row to="/plant" name="What to plant">Native plants that feed the most animals</Row>
            <Row to="/learn" name="Learn">Keystones, habitats and invasive species explained</Row>
          </ul>
        </section>

        <section aria-labelledby="play" className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 id="play" className="text-xl font-bold text-stone-900">Play</h2>
          <p className="mb-4 mt-1 text-sm text-stone-600">Build a patch of land where every species finds what it needs.</p>
          {long ? <Link to="/play" onClick={play(long.mode)} className={MAIN_BUTTON}>Go on: {long.place}, turn {long.turn}</Link>
            : <Link to="/play" onClick={play('day')} className={MAIN_BUTTON}>{isNew ? 'Play your first patch' : day === 'started' ? "Go on with today's patch" : "Play today's patch"}</Link>}
          <ul className="mt-3 divide-y divide-stone-200">
            {(long || isNew) && <Row to="/play" onClick={play('day')} name="Today's patch">{dayWords}</Row>}
            {!long && <Row to="/play" onClick={play('long')} name="Long game">Look after one place for as long as you like</Row>}
            <Row to="/play/map" name="Map of places">{decks.length} places to play, and how they connect</Row>
            <Row to="/play/how" name="How to play">The rules, and what to do when things go wrong</Row>
          </ul>
        </section>
      </div>
    </div>
  );
}
