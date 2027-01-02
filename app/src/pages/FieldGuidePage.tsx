import { Link, useLocation, useParams } from 'react-router-dom';
import { guide, themes, topicPath, type Theme } from '../lib/fieldGuide';
import { LESSONS } from '../lib/lessons';
import BankGuidePage from './BankGuidePage';

const topics = {
  water: {
    title: 'When the creek runs low',
    real: 'Researchers at Pennypack Preserve found an active beaver lodge at a pond. They found cut stumps uphill from the lodge. At a separate stream site, some beaver trails overlapped deer trails.',
    source: { title: 'Ankudovich and colleagues · Pennypack Preserve', url: 'https://geoapps.geosociety.org/abstracts/paper/374471' },
    game: 'At the dry creek, grow food for beavers. Four beavers can hold back water. If the level falls, check their food again. Keep the water at marsh or pond for the animals that need it.',
  },
  meadows: {
    title: 'Leave a refuge between cuts',
    real: 'Mowing the entire field at once removes cover. Pennsylvania wildlife guidance recommends rotating the cut so part of the field stays tall.',
    source: LESSONS.meadow.sources[0],
    game: 'Invite volunteers. Cut one third, then sow grasses and wildflowers while the other thirds grow. Try a cut every two turns. Keep some cover aged 3–7 turns and cut before a third reaches 8.',
  },
  ponds: {
    title: 'Clear water that stays clear',
    real: LESSONS.fishing.real[0],
    source: LESSONS.fishing.sources[0],
    game: 'Skimming opens water briefly. Invite volunteers, cut fertilizer runoff and grow two kinds of bank plants. One section then clears each turn. Open a fishing spot and keep three sections clear alongside four kinds of animals.',
  },
  pressure: {
    title: 'Give young plants time to grow',
    real: 'In a five-year study in Maryland and Virginia, young oaks increased only where deer were excluded and invasive plants were removed together.',
    source: LESSONS.invasive.sources[1],
    game: 'In a new campaign, pull weeds by hand from turn one. Each costs 1 plus its cover. At the first creek a new arrival gets one turn before it can break a clear run. Reducing the herd costs only effort. A yearly hunt needs volunteers and a previous herd reduction. Training a weeding crew needs local volunteers and a previous pull.',
  },
  community: {
    title: 'Give an animal a second option',
    game: 'Check which food or shelter a species depends on. Add another suitable kind before the first disappears. For hunters, look for prey already in the patch. Meet all chapter goals at the end of the same turn.',
  },
} as const;

export default function FieldGuidePage({ banks = false }: { banks?: boolean }) {
  const { theme } = useParams();
  const { state } = useLocation();
  const keys = Object.keys(themes) as Theme[];
  const current = banks ? 'stream-banks' : keys.find(key => key === theme);
  const topic = current && current !== 'stream-banks' ? topics[current] : undefined;
  const link = 'font-medium text-emerald-800 underline underline-offset-2';
  return <div className="mx-auto max-w-2xl space-y-4 text-base leading-6 text-stone-800">
    <nav className="flex flex-wrap gap-3 text-sm">
      <Link className={link} to="/learn">Learn</Link>
      {current && <Link className={link} to={guide}>Field guide</Link>}
      {state?.help && <Link className={link} to={state.from} state={{ resumePatch: true }}>Back to patch</Link>}
    </nav>
    <h1 className="text-2xl font-bold">{current ? themes[current] : 'Field guide'}</h1>
    {!current && <ul className="divide-y divide-stone-200">{keys.map(key => <li key={key}>
      <Link className="block py-3 text-emerald-900" to={topicPath(key)}>
        <strong>{themes[key]}</strong>
        <span className="block text-sm text-stone-600">{key === 'stream-banks' ? 'Roots hold a stream bank' : topics[key].title}</span>
      </Link>
    </li>)}</ul>}
    {state?.help && <section className="space-y-1 rounded-lg bg-emerald-50 p-3">
      <h2 className="font-semibold">{state.text}</h2>
      <p>Game rule · {state.help}</p>
    </section>}
    {current === 'stream-banks' && <BankGuidePage />}
    {topic && <>
      <h2 className="text-xl font-semibold">{topic.title}</h2>
      {'real' in topic && <section className="space-y-2">
        <p>{topic.real}</p>
        <a className={link + ' text-sm'} href={topic.source.url} target="_blank" rel="noreferrer">{topic.source.title} ↗</a>
      </section>}
      <section className="space-y-1 border-t border-stone-200 pt-3">
        <h2 className="font-semibold">In the game</h2>
        <p>{topic.game}</p>
      </section>
    </>}
  </div>;
}
