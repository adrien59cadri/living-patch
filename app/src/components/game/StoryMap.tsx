import type { Campaign, Deck } from '../../types';
import type { LongGame } from '../../lib/gameStorage';
import { useRef, useState } from 'react';
import { StoryMapDrawing } from './StoryMapDrawing';
import { drawings, positions, type MapDrawing } from './storyMapOptions';

const future = [
  { name: 'Meadow', story: 'A closely mown lawn has few flowers. Space for meadow plants and unmown cover can bring life back.', landscape: 'upstream meadow' },
  { name: 'Fishing pond', story: 'Too many nutrients reach the pond. Restore its banks while keeping open water and fishing access.', landscape: 'upstream fishing pond' },
];

const remaining = (campaign: Campaign) => campaign.id === 'first_stream'
  ? future.filter(place => place.name !== 'Meadow' || !campaign.steps.some(step => step.place === 'story_meadow')) : [];

export function StoryLevels({ campaign, hasProgress, done, onOpen, onRestart }: {
  campaign: Campaign;
  hasProgress: boolean;
  done: number;
  onOpen: () => void;
  onRestart: () => void;
}) {
  const [asking, setAsking] = useState(false);
  const patchCount = new Set(campaign.steps.map(step => step.place)).size + remaining(campaign).length;
  const status = done >= campaign.steps.length ? 'Done' : hasProgress ? 'In progress' : 'Open';
  const statusIcon = status === 'Done' ? '✓' : status === 'In progress' ? '◐' : '○';
  return <section aria-label="Campaign levels" className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-700">
    <h1 className="text-xl font-bold text-stone-900">Campaign levels</h1>
    <ol className="relative space-y-4 before:absolute before:bottom-8 before:left-3 before:top-8 before:w-1 before:bg-emerald-700">
      <li className="relative pl-9">
        <span aria-hidden="true" className="absolute left-1 top-6 h-5 w-5 rounded-full border-4 border-emerald-700 bg-white" />
        <button onClick={onOpen} className="w-full rounded-lg border border-emerald-700 bg-emerald-50 p-3 text-left font-semibold text-emerald-900 hover:bg-emerald-100">
          Level 1: {campaign.name}{' '}
          <span className="mt-1 block text-xs font-normal"><span aria-hidden="true">{statusIcon}</span> {patchCount} {patchCount === 1 ? 'patch' : 'patches'}{remaining(campaign).length > 0 && ` (${remaining(campaign).length} coming later)`} · {status}</span>
        </button>
      </li>
      <li className="relative pl-9">
        <span aria-hidden="true" className="absolute left-1 top-6 h-5 w-5 rounded-full border-4 border-emerald-700 bg-stone-200" />
        <div className="rounded-lg border border-stone-300 bg-stone-50 p-3">
          <strong>Level 2 <span aria-hidden="true">🔒</span><span className="sr-only">Locked</span></strong>
          <p>Not decided yet</p>
        </div>
      </li>
    </ol>
    {hasProgress && (asking ? <div className="space-y-2 rounded-lg border border-red-300 bg-red-50 p-3">
      <p role="status"><strong>Restart the campaign?</strong> This clears every story level, patch, and choice. Skirmish, daily games, the Archive, achievements, and your Life List stay.</p>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setAsking(false)} className="rounded-lg border border-stone-400 px-3 py-2 font-medium">Keep campaign</button>
        <button onClick={() => { setAsking(false); onRestart(); }} className="rounded-lg bg-red-700 px-3 py-2 font-medium text-white hover:bg-red-800">Restart campaign</button>
      </div>
    </div> : <button onClick={() => setAsking(true)} className="rounded-lg border border-red-700 px-3 py-2 font-medium text-red-800 hover:bg-red-50">Restart campaign</button>)}
  </section>;
}

export function StoryMap({ campaign, decks, games, done, onBegin, onBack, hasProgress, onRestartLevel, onRestartPatch, drawing = 'landscape', onDrawingChange }: {
  campaign: Campaign;
  decks: Deck[];
  games: Record<string, LongGame>;
  done: number;
  onBegin: () => void;
  onBack?: () => void;
  hasProgress?: boolean;
  onRestartLevel?: () => void;
  onRestartPatch?: (place: string) => void;
  drawing?: MapDrawing;
  onDrawingChange?: (drawing: MapDrawing) => void;
}) {
  const places = campaign.steps.filter((step, index) => campaign.steps.findIndex(s => s.place === step.place) === index);
  const list = useRef<HTMLOListElement>(null);
  const [askingForPlace, setAskingForPlace] = useState<string | null>(null);
  const [askingToRestartLevel, setAskingToRestartLevel] = useState(false);
  const mapPlaces = places.map(step => {
    const deck = decks.find(d => d.id === step.place);
    return {
      name: deck?.name ?? step.name,
      active: campaign.steps[done]?.place === step.place,
      finished: campaign.steps.every((s, index) => s.place !== step.place || index < done),
      available: true,
    };
  });
  const firstFinished = mapPlaces[0]?.finished;
  const secondFinished = mapPlaces[1]?.finished;
  const planned = remaining(campaign);
  const showPlanned = planned.length > 0;
  const selected = drawings.some(option => option.id === drawing) ? drawing : 'landscape';
  const labels = [
    `① ${firstFinished ? '✓' : mapPlaces[0]?.active ? '○' : '🔒'} Creek`,
    `② ${secondFinished ? '✓' : mapPlaces[1]?.active ? '○' : '🔒'} Dry creek`,
    `③ ${mapPlaces[2]?.finished ? '✓' : mapPlaces[2]?.active ? '○' : '🔒'} Meadow`, '④ 🔒 Fishing pond',
  ];
  return (
    <section aria-label="Campaign map" className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
      {onBack && <button onClick={onBack} className="rounded-lg border border-stone-300 px-3 py-2 font-medium hover:bg-stone-50">← Campaign levels</button>}
      <h1 className="text-lg font-bold text-stone-900">{campaign.name}</h1>
      <p>{campaign.about}</p>
      <div className="relative overflow-hidden rounded-xl border border-emerald-800/20 bg-emerald-50">
        <StoryMapDrawing drawing={selected} firstFinished={!!firstFinished} secondFinished={!!secondFinished} />
        {mapPlaces.map((place, index) => {
          const status = place.finished ? 'Finished' : place.active ? 'Open' : place.available ? 'Locked until the previous patch is finished' : 'Coming later';
          const landscape = index === 2 ? 'upstream meadow' : index === 1 ? place.finished ? 'downstream restored pond' : 'downstream creek' : 'upstream creek';
          const locked = !place.finished && !place.active;
          const statusIcon = place.finished ? '✓' : place.active ? '○' : '🔒';
          return <button key={index} type="button" onClick={() => place.active ? onBegin() : list.current?.scrollIntoView({ block: 'nearest' })}
            aria-label={`${index + 1}. ${place.name}, ${status}, ${landscape}`}
            style={{ left: `${positions[selected][index][0]}%`, top: `${positions[selected][index][1]}%` }}
            className="absolute w-[42%] rounded-lg border border-stone-300 bg-white/95 px-2 py-2 text-left text-xs text-stone-800 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
            <strong className="block">{['①', '②', '③'][index]} {place.name}</strong>
            <span className="block"><span aria-hidden="true">{statusIcon}</span>{locked ? <span className="sr-only"> {status}</span> : ` ${status}`}</span>
            <span className="block">{landscape}</span>
          </button>;
        })}
        {showPlanned && planned.map((place, i) => <button key={place.name} type="button" onClick={() => list.current?.scrollIntoView({ block: 'nearest' })}
          aria-label={`${i + places.length + 1}. ${place.name}, Coming later after patch 2, ${place.landscape}`}
          style={{ left: `${positions[selected][i + places.length][0]}%`, top: `${positions[selected][i + places.length][1]}%` }}
          className="absolute w-[42%] rounded-lg border border-stone-300 bg-white/95 px-2 py-2 text-left text-xs text-stone-800 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
          <strong className="block">{i + places.length === 2 ? '③' : '④'} {place.name}</strong>
          <span aria-hidden="true">🔒</span><span className="sr-only"> Coming later after patch 2</span>
          <span className="block">{place.landscape}</span>
        </button>)}
      </div>
      {showPlanned && onDrawingChange && <section aria-label="Choose a map drawing" className="space-y-2">
        <h2 className="font-semibold">Choose a map drawing</h2>
        <p className="text-xs">Scroll sideways to compare. Your choice stays on this device.</p>
        <div className="flex snap-x gap-3 overflow-x-auto pb-2">
          {drawings.map(option => <div key={option.id} className="w-56 shrink-0 snap-start rounded-lg border border-stone-300 p-2">
            <StoryMapDrawing drawing={option.id} firstFinished={!!firstFinished} secondFinished={!!secondFinished} labels={labels} />
            <button type="button" aria-pressed={selected === option.id} onClick={() => onDrawingChange(option.id)}
              className="mt-2 w-full rounded-lg border border-emerald-700 px-3 py-2 font-medium text-emerald-900">
              {selected === option.id ? `Using ${option.name}` : `Use ${option.name}`}
            </button>
          </div>)}
        </div>
      </section>}
      <ol ref={list} className="space-y-2">
        {places.map(step => {
          const current = campaign.steps[done];
          const active = current?.place === step.place;
          const finished = campaign.steps.every((s, index) => s.place !== step.place || index < done);
          const deck = decks.find(d => d.id === step.place);
          const game = games[step.place];
          const state = finished ? 'Finished' : active ? 'Open' : 'Locked until the previous patch is finished';
          const stateIcon = finished ? '✓' : active ? '○' : '🔒';
          return <li key={step.id} className="rounded-lg border border-stone-200 p-3">
            <strong><span aria-hidden="true">{step.icon}</span> {deck?.name ?? step.name}</strong>
            {deck?.in_short && <p className="mt-1">{deck.in_short}</p>}
            <p className="mt-2 text-xs"><span aria-hidden="true">{stateIcon}</span>{active ? ' Open' : finished ? ' Finished' : <span className="sr-only"> {state}</span>}</p>
            {active
              ? <button onClick={onBegin} className="mt-2 block rounded-lg bg-emerald-700 px-3 py-2 font-medium text-white hover:bg-emerald-800">Begin {current.name}</button>
              : null}
            {onRestartPatch && (game || finished) && (askingForPlace === step.place ? <div className="mt-3 space-y-2 rounded-lg border border-red-300 bg-red-50 p-3">
                <p role="status"><strong>Restart {deck?.name ?? step.name}?</strong> This clears this patch and its progress. Other patches stay; later patches lock until this one is finished. Skirmish, daily games, the Archive, achievements, and your Life List stay.</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setAskingForPlace(null)} className="rounded-lg border border-stone-400 px-3 py-2 font-medium">Keep this patch</button>
                  <button onClick={() => { setAskingForPlace(null); onRestartPatch(step.place); }} className="rounded-lg bg-red-700 px-3 py-2 font-medium text-white hover:bg-red-800">Restart patch</button>
                </div>
              </div> : <button onClick={() => setAskingForPlace(step.place)} className="mt-2 block rounded-lg border border-red-700 px-3 py-2 font-medium text-red-800 hover:bg-red-50">Restart {deck?.name ?? step.name}</button>)}
          </li>;
        })}
        {showPlanned && planned.map((place, i) => <li key={place.name} className="rounded-lg border border-stone-200 p-3">
          <strong>{i + places.length === 2 ? '③' : '④'} {place.name}</strong>
          <p className="mt-1">{place.story}</p>
          <p className="mt-2 text-xs"><span aria-hidden="true">🔒</span> Coming later, after patch 2</p>
        </li>)}
      </ol>
      {done >= campaign.steps.length && <p>{campaign.end}</p>}
      {hasProgress && onRestartLevel && (askingToRestartLevel ? <div className="space-y-2 rounded-lg border border-red-300 bg-red-50 p-3">
        <p role="status"><strong>Restart this level?</strong> This clears all patches and all progress on this map. Other levels, Skirmish, daily games, the Archive, achievements, and your Life List stay.</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setAskingToRestartLevel(false)} className="rounded-lg border border-stone-400 px-3 py-2 font-medium">Keep level</button>
          <button onClick={() => { setAskingToRestartLevel(false); onRestartLevel(); }} className="rounded-lg bg-red-700 px-3 py-2 font-medium text-white hover:bg-red-800">Restart level</button>
        </div>
      </div> : <button onClick={() => setAskingToRestartLevel(true)} className="rounded-lg border border-red-700 px-3 py-2 font-medium text-red-800 hover:bg-red-50">Restart level</button>)}
    </section>
  );
}
