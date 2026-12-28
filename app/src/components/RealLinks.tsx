import { Link } from 'react-router-dom';
import { LESSONS } from '../lib/lessons';
import { placesWith, realPlace, realTopic, topicsOf } from '../lib/realLife';
import type { Deck, Species } from '../types';

/** On the page of a species: where to read on about the places and the problems it is a part of */
export function RealLinks({ species, decks }: { species: Species; decks: Deck[] }) {
  const places = placesWith(species, decks);
  const row = 'block py-2 text-sm font-medium text-emerald-700 underline';
  return (
    <section aria-label="Learn more" className="rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="font-semibold text-stone-900">🌍 Learn more</h2>
      <ul>
        {topicsOf(species, decks).map(id => <li key={id}><Link to={realTopic(id)} className={row}>{LESSONS[id].title}</Link></li>)}
        {places.map(p => <li key={p.id}><Link to={realPlace(p.id)} className={row}>A place where it can live: {p.name}</Link></li>)}
      </ul>
    </section>
  );
}
