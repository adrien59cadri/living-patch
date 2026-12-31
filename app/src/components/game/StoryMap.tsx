import type { Campaign, Deck } from '../../types';
import type { LongGame } from '../../lib/gameStorage';
import { useRef, useState } from 'react';

export function StoryLevels({ campaign, hasProgress, done, onOpen, onRestart }: {
  campaign: Campaign;
  hasProgress: boolean;
  done: number;
  onOpen: () => void;
  onRestart: () => void;
}) {
  const [asking, setAsking] = useState(false);
  const patchCount = new Set(campaign.steps.map(step => step.place)).size;
  const status = done >= campaign.steps.length ? 'Done' : hasProgress ? 'In progress' : 'Open';
  const statusIcon = status === 'Done' ? '✓' : status === 'In progress' ? '◐' : '○';
  return <section aria-label="Campaign levels" className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-700">
    <h1 className="text-xl font-bold text-stone-900">Campaign levels</h1>
    <ol className="relative space-y-4 before:absolute before:bottom-8 before:left-3 before:top-8 before:w-1 before:bg-emerald-700">
      <li className="relative pl-9">
        <span aria-hidden="true" className="absolute left-1 top-6 h-5 w-5 rounded-full border-4 border-emerald-700 bg-white" />
        <button onClick={onOpen} className="w-full rounded-lg border border-emerald-700 bg-emerald-50 p-3 text-left font-semibold text-emerald-900 hover:bg-emerald-100">
          Level 1: {campaign.name}{' '}
          <span className="mt-1 block text-xs font-normal"><span aria-hidden="true">{statusIcon}</span> {patchCount} {patchCount === 1 ? 'patch' : 'patches'} · {status}</span>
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

export function StoryMap({ campaign, decks, games, done, onBegin, onBack, hasProgress, onRestartLevel, onRestartPatch }: {
  campaign: Campaign;
  decks: Deck[];
  games: Record<string, LongGame>;
  done: number;
  onBegin: () => void;
  onBack?: () => void;
  hasProgress?: boolean;
  onRestartLevel?: () => void;
  onRestartPatch?: (place: string) => void;
}) {
  const places = campaign.steps.filter((step, index) => campaign.steps.findIndex(s => s.place === step.place) === index);
  const list = useRef<HTMLOListElement>(null);
  const [askingForPlace, setAskingForPlace] = useState<string | null>(null);
  const [askingToRestartLevel, setAskingToRestartLevel] = useState(false);
  const mapPlaces = places.slice(0, 2).map(step => {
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
  return (
    <section aria-label="Campaign map" className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
      {onBack && <button onClick={onBack} className="rounded-lg border border-stone-300 px-3 py-2 font-medium hover:bg-stone-50">← Campaign levels</button>}
      <h1 className="text-lg font-bold text-stone-900">{campaign.name}</h1>
      <p>{campaign.about}</p>
      <div className="relative overflow-hidden rounded-xl border border-emerald-800/20 bg-emerald-50">
        <svg aria-hidden="true" viewBox="0 0 320 280" className="block w-full">
          <rect width="320" height="280" fill="#e8efd9" />
          <path d="M0 85 Q75 35 160 80 T320 65 V0 H0Z" fill="#d2e3c2" />
          <path d="M0 200 Q75 160 160 210 T320 190 V280 H0Z" fill="#d7e7c8" />
          <path d="M-20 62 C65 42 73 135 160 142" fill="none" stroke="#92bfa9" strokeWidth="38" />
          <path d="M-20 62 C65 42 73 135 160 142" fill="none" stroke="#72b9ca" strokeWidth="25" />
          <path d="M160 142 C245 149 250 230 340 207" fill="none" stroke={secondFinished ? '#92bfa9' : '#d4c2a0'} strokeWidth="38" />
          <path d="M160 142 C245 149 250 230 340 207" fill="none" stroke={secondFinished ? '#72b9ca' : '#ead9b9'} strokeWidth="25" />
          {!secondFinished && <path d="M184 151 l9 8 8 -3 8 9 m19 17 9 2 5 9" fill="none" stroke="#a98f6b" strokeWidth="2" />}
          <g fill={firstFinished ? '#43845b' : '#829b69'}>
            <circle cx="30" cy="145" r="13" /><circle cx="51" cy="155" r="10" /><circle cx="120" cy="45" r="12" />
          </g>
          <g fill={secondFinished ? '#43845b' : '#b2a57a'}>
            <circle cx="201" cy="222" r="12" /><circle cx="290" cy="111" r="14" /><circle cx="276" cy="130" r="9" />
          </g>
          {firstFinished && <path d="M16 177 l8 -12 8 12 m63 -66 8 -12 8 12" fill="none" stroke="#43845b" strokeWidth="3" />}
          {secondFinished && <ellipse cx="260" cy="176" rx="33" ry="16" fill="#72b9ca" stroke="#92bfa9" strokeWidth="5" />}
          <path d="M145 110 l11 6 -10 6" fill="none" stroke="#356d78" strokeWidth="2" />
        </svg>
        {mapPlaces.map((place, index) => {
          const status = place.finished ? 'Finished' : place.active ? 'Open' : place.available ? 'Locked until the previous patch is finished' : 'Coming later';
          const landscape = index === 1 ? place.finished ? 'downstream restored pond' : 'downstream creek' : 'upstream creek';
          const locked = !place.finished && !place.active;
          const statusIcon = place.finished ? '✓' : place.active ? '○' : '🔒';
          return <button key={index} type="button" onClick={() => place.active ? onBegin() : list.current?.scrollIntoView({ block: 'nearest' })}
            aria-label={`${index + 1}. ${place.name}, ${status}, ${landscape}`}
            className={`absolute w-[43%] rounded-lg border border-stone-300 bg-white/95 px-2 py-2 text-left text-xs text-stone-800 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${index === 0 ? 'left-[5%] top-[8%]' : 'right-[4%] bottom-[8%]'}`}>
            <strong className="block">{index === 0 ? '①' : '②'} {place.name}</strong>
            <span className="block"><span aria-hidden="true">{statusIcon}</span>{locked ? <span className="sr-only"> {status}</span> : ` ${status}`}</span>
            <span className="block">{landscape}</span>
          </button>;
        })}
      </div>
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
                  <button onClick={() => { setAskingForPlace(null); onRestartPatch(step.place); }} className="rounded-lg bg-red-700 px-3 py-2 font-medium text-white hover:bg-red-800">Restart creek</button>
                </div>
              </div> : <button onClick={() => setAskingForPlace(step.place)} className="mt-2 block rounded-lg border border-red-700 px-3 py-2 font-medium text-red-800 hover:bg-red-50">Restart {deck?.name ?? step.name}</button>)}
          </li>;
        })}
      </ol>
      {done >= campaign.steps.length && <p>{campaign.end}</p>}
      {hasProgress && onRestartLevel && (askingToRestartLevel ? <div className="space-y-2 rounded-lg border border-red-300 bg-red-50 p-3">
        <p role="status"><strong>Restart this level?</strong> This clears both patches and all progress on this map. Other levels, Skirmish, daily games, the Archive, achievements, and your Life List stay.</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setAskingToRestartLevel(false)} className="rounded-lg border border-stone-400 px-3 py-2 font-medium">Keep level</button>
          <button onClick={() => { setAskingToRestartLevel(false); onRestartLevel(); }} className="rounded-lg bg-red-700 px-3 py-2 font-medium text-white hover:bg-red-800">Restart level</button>
        </div>
      </div> : <button onClick={() => setAskingToRestartLevel(true)} className="rounded-lg border border-red-700 px-3 py-2 font-medium text-red-800 hover:bg-red-50">Restart level</button>)}
    </section>
  );
}
