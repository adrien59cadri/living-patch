import type { Campaign, Deck } from '../../types';
import { STARTING_HERD, MOST_DEER } from '../../lib/herd';
import { invasionInterval, levelOf } from '../../lib/level';
import type { Level } from '../../lib/level';
import { LONG_RULES, PATCH_PRESSURE_RULES } from '../../lib/rules';
import type { LongGame } from '../../lib/gameStorage';
import { useRef } from 'react';

export function StoryMap({ campaign, decks, games, level, done, onBegin }: { campaign: Campaign; decks: Deck[]; games: Record<string, LongGame>; level: Level; done: number; onBegin: () => void }) {
  const places = campaign.steps.filter((step, index) => campaign.steps.findIndex(s => s.place === step.place) === index);
  const list = useRef<HTMLOListElement>(null);
  const mapPlaces = places.slice(0, 2).map(step => ({
    name: decks.find(d => d.id === step.place)?.name ?? step.name,
    active: campaign.steps[done]?.place === step.place,
    finished: campaign.steps.every((s, index) => s.place !== step.place || index < done),
    available: true,
  }));
  if (mapPlaces.length < 2 && campaign.next) mapPlaces.push({ name: campaign.next.replace(/🔒\s*/g, ''), active: false, finished: false, available: false });
  const firstFinished = mapPlaces[0]?.finished;
  const secondFinished = mapPlaces[1]?.finished;
  return (
    <section aria-label="Campaign map" className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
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
          const landscape = index === 1 ? place.finished ? 'downstream restored pond' : 'downstream dry creek' : 'upstream creek';
          return <button key={index} type="button" onClick={() => place.active ? onBegin() : list.current?.scrollIntoView({ block: 'nearest' })}
            aria-label={`${index + 1}. ${place.name}, ${status}, ${landscape}`}
            className={`absolute w-[43%] rounded-lg border border-stone-300 bg-white/95 px-2 py-2 text-left text-xs text-stone-800 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${index === 0 ? 'left-[5%] top-[8%]' : 'right-[4%] bottom-[8%]'}`}>
            <strong className="block">{index === 0 ? '①' : '②'} {place.name}</strong>
            <span>{status}</span>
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
          const start = deck?.starts?.find(s => game ? game.seed.endsWith(`~${s.id}`) : s.id === step.start);
          const herd = deck?.grazer ? Math.min(deck.grazing?.capacity ?? MOST_DEER, start?.herd ?? deck.grazing?.start ?? STARTING_HERD) : 0;
          const interval = invasionInterval(game ? levelOf(game.seed) : level, (game?.rules ?? LONG_RULES) >= PATCH_PRESSURE_RULES ? deck?.invader_every : undefined);
          return <li key={step.id} className="rounded-lg border border-stone-200 p-3">
            <strong><span aria-hidden="true">{step.icon}</span> {deck?.name ?? step.name}</strong>
            {deck?.invader_every !== undefined && <p>{herd > 0 && `Starts with ${herd} deer. `}Once the first invasive plant has come, a new one follows every {interval} turns.</p>}
            {finished ? <span> · Finished</span> : active
              ? <button onClick={onBegin} className="mt-2 block rounded-lg bg-emerald-700 px-3 py-2 font-medium text-white hover:bg-emerald-800">Begin {current.name}</button>
              : <span> · Locked until the previous patch is finished</span>}
          </li>;
        })}
        {campaign.next && <li className="rounded-lg border border-stone-200 p-3"><strong>🔒 {campaign.next}</strong> · Coming later, not in this version yet</li>}
      </ol>
      {done >= campaign.steps.length && <p>{campaign.end}</p>}
    </section>
  );
}
