import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { REGIONS } from '../../../pack-tools/lib/vocabulary';
import { useDataset } from '../hooks/useDataset';
import { LESSONS } from '../lib/lessons';
import { TOPICS } from '../lib/realLife';
import type { RealPlace } from '../types';

const Sources = ({ links }: { links: RealPlace['links'] }) => (
  <ul>
    {links.map(({ title, url }) => (
      <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 text-emerald-700 underline">{title} ↗</a></li>
    ))}
  </ul>
);

const Facts = ({ facts }: { facts: string[] }) => <ul className="list-disc space-y-1.5 pl-5">{facts.map(fact => <li key={fact}>{fact}</li>)}</ul>;

const CARD = 'scroll-mt-16 rounded-lg border border-stone-200 bg-white';
const HEAD = 'cursor-pointer px-4 py-3 font-semibold text-stone-900';
const BODY = 'space-y-3 border-t border-stone-200 px-4 py-3';

/** What is true behind the patches and the rules, with the pages it comes from. Other pages link to one place or one topic */
export default function RealLifePage() {
  const { decks, planned } = useDataset();
  const [params] = useSearchParams();
  const place = params.get('place');
  const topic = params.get('topic');
  const asked = useRef<HTMLDetailsElement>(null);
  // Some browsers return a promise from scrollIntoView, which React must not get as a cleanup
  useEffect(() => { void asked.current?.scrollIntoView(); }, [place, topic]);

  const places = [
    ...decks.map(d => ({ id: d.id, name: d.name, region: d.region, real: d.real, about: d.near, isIdea: false })),
    ...planned.map(p => ({ id: p.name, name: p.name, region: p.region, real: p.real, about: 'Not in the game yet', isIdea: true })),
  ];
  const regions = [...new Set(places.map(p => p.region))];

  return (
    <div className="space-y-6 text-sm leading-6 text-stone-700">
      <div>
        <h1 className="text-2xl font-bold text-stone-800">In real life</h1>
        <p className="mt-1">The places and research behind the patches, what goes wrong, and what people do about it. Each entry links to the pages it comes from.</p>
        <p className="mt-1"><Link to="/tools" className="inline-block py-1 font-medium text-emerald-700 underline">Tools and actions</Link></p>
        <p className="mt-1"><Link to="/play/world" className="inline-block py-1 font-medium text-emerald-700 underline">Map of places</Link> <span aria-hidden="true">·</span> <Link to="/species" className="inline-block py-1 font-medium text-emerald-700 underline">Species</Link> <span aria-hidden="true">·</span> <Link to="/play/how" className="inline-block py-1 font-medium text-emerald-700 underline">How to play</Link></p>
      </div>

      {regions.map(region => (
        <section key={region} aria-label={`Places: ${REGIONS[region].label}`} className="space-y-2">
          <h2 className="text-lg font-semibold text-stone-900">Places: {REGIONS[region].label}</h2>
          {places.filter(p => p.region === region).map(({ id, name, real, about, isIdea }) => (
            <details key={`${id} ${id === place}`} ref={id === place ? asked : undefined} open={id === place} className={CARD}>
              <summary className={HEAD}>{name} <span className="font-normal text-stone-600">· {about}</span></summary>
              <div className={BODY}>
                {real ? <><Facts facts={real.facts} /><Sources links={real.links} /></> : <p>We have not collected sources about this place yet.</p>}
                {!isIdea && <Link to="/play/world" className="inline-block py-1 font-medium text-emerald-700 underline">Find it on the map</Link>}
              </div>
            </details>
          ))}
        </section>
      ))}

      {TOPICS.map(({ title, ids }) => (
        <section key={title} aria-label={title} className="space-y-2">
          <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
          {ids.map(id => (
            <details key={`${id} ${id === topic}`} ref={id === topic ? asked : undefined} open={id === topic} className={CARD}>
              <summary className={HEAD}>{LESSONS[id].icon} {LESSONS[id].title}</summary>
              <div className={BODY}>
                <Facts facts={LESSONS[id].real} />
                <p className="text-stone-600"><strong>In the game:</strong> {LESSONS[id].game}</p>
                {LESSONS[id].sources.length > 0 && <Sources links={LESSONS[id].sources} />}
              </div>
            </details>
          ))}
        </section>
      ))}
    </div>
  );
}
