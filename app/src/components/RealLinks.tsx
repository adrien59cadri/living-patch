import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { mapPath } from '../lib/playPaths';
import { LESSONS } from '../lib/lessons';
import { placesWith, realPlace, realTopic, topicsOf } from '../lib/realLife';
import type { Deck, Species } from '../types';

const PlaceNeed = lazy(() => import('./PlaceNeed'));

/** On the page of a species: where to read on about the places and the problems it is a part of */
export function RealLinks({ species, decks }: { species: Species; decks: Deck[] }) {
  const places = placesWith(species, decks);
  const row = 'block py-2 text-sm font-medium text-emerald-700 underline';
  return (
    <section aria-label="Learn more" className="rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="font-semibold text-stone-900">🌍 Learn more</h2>
      <ul>
        {topicsOf(species, decks).map(id => <li key={id}><Link to={realTopic(id)} className={row}>{LESSONS[id].title}</Link></li>)}
        <li><Link to="/credits" className={row}>Credits</Link></li>
      </ul>
      {places.length > 0 && <section aria-label="In the game" className="mt-3">
        <h3 className="font-semibold">In the game</h3>
        <p className="text-sm">Can appear at these places, depending on the deal.</p>
        <ul className="divide-y divide-stone-100 text-sm">
          {places.map(p => <li key={p.id} className="py-2">
            <div className="flex flex-wrap items-center gap-x-4">
              <Link to={realPlace(p.id)} className={row}>{p.name}</Link>
              <Link to={mapPath(p.region)} className={row} aria-label={'Play on the map for ' + p.name}>Play on map →</Link>
            </div>
            <Suspense fallback={null}><PlaceNeed place={p} id={species.id} /></Suspense>
          </li>)}
        </ul>
      </section>}
    </section>
  );
}
