import type { Campaign, Deck } from '../../types';
import { STARTING_HERD, MOST_DEER } from '../../lib/herd';
import { invasionInterval, levelOf } from '../../lib/level';
import type { Level } from '../../lib/level';
import { LONG_RULES, PATCH_PRESSURE_RULES } from '../../lib/rules';
import type { LongGame } from '../../lib/gameStorage';

export function StoryMap({ campaign, decks, games, level, done, onBegin }: { campaign: Campaign; decks: Deck[]; games: Record<string, LongGame>; level: Level; done: number; onBegin: () => void }) {
  const places = campaign.steps.filter((step, index) => campaign.steps.findIndex(s => s.place === step.place) === index);
  return (
    <section aria-label="Campaign map" className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
      <h1 className="text-lg font-bold text-stone-900">{campaign.name}</h1>
      <p>{campaign.about}</p>
      <ol className="space-y-2">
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
            {deck?.invader_every !== undefined && <p>Herd at the start: {herd}. After the first arrival, an invader is scheduled every {interval} turns.</p>}
            {finished ? <span> · Finished</span> : active
              ? <button onClick={onBegin} className="mt-2 block rounded-lg bg-emerald-700 px-3 py-2 font-medium text-white hover:bg-emerald-800">Begin {current.name}</button>
              : <span> · Locked until the previous patch is finished</span>}
          </li>;
        })}
        {campaign.next && <li className="rounded-lg border border-stone-200 p-3"><strong>🔒 {campaign.next}</strong> · Not yet available</li>}
      </ol>
      {done >= campaign.steps.length && <p>{campaign.end}</p>}
    </section>
  );
}
