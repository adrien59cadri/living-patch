import { useState } from 'react';
import { STOCK_PLANTS } from '../../lib/game';
import type { Help } from '../../lib/game';
import { listed } from '../../lib/points';
import { ACTION_STYLE } from './actionStyle';

interface Props {
  onStart: (help?: Help) => void;
  /** What the player's other patches could give. Asked for only when a new game is about to start */
  offers?: () => Help[];
  nameOf?: (id: string) => string;
  /** Fish that come in every new game here, as the player opened the stream */
  brought?: string[];
}

/** Starts an endless game over. Asks first, as the old one can't be brought back */
export function NewGame({ onStart, offers = () => [], nameOf = id => id, brought = [] }: Props) {
  const [asking, setAsking] = useState<Help[] | null>(null);
  const button = `${ACTION_STYLE} px-3 py-1.5`;
  const start = (help?: Help) => {
    setAsking(null);
    onStart(help);
  };
  return (
    <div className="space-y-2 text-sm text-stone-600">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status">{asking ? 'Give up this patch? It can’t be brought back.' : 'Your patch is kept between visits.'}</p>
        {asking ? (
          <div className="flex gap-2">
            <button onClick={() => setAsking(null)} className={button}>Keep playing</button>
            <button onClick={() => start()} className={button}>{asking.length > 0 ? 'Start over alone' : 'Start over'}</button>
          </div>
        ) : <button onClick={() => setAsking(offers())} className={button}>New game</button>}
      </div>
      {asking && brought.length > 0 && <p>🐟 The stream is open, so {listed(brought.map(nameOf), Infinity)} can come by {brought.length === 1 ? 'itself' : 'themselves'} either way.</p>}
      {asking?.map(help => (
        <div key={help.place} className="rounded-lg border border-emerald-700 bg-white p-3 text-stone-800">
          <p><strong>🤝 Your {help.name} can help.</strong>{' '}
            {help.species.length > 0 && <>From there {listed(help.species.map(nameOf), Infinity)} could come over by {help.species.length === 1 ? 'itself' : 'themselves'}, if the new land suits them. </>}
            {help.seeds.length > 0 && <>You also have seed of {listed(help.seeds.map(nameOf), Infinity)}. </>}
            {help.species.length + help.seeds.length > 0 && 'They take no cards. '}
            {help.stock && <>Its nursery raises {listed(help.stock.map(nameOf), Infinity)} for you: free cards, with {STOCK_PLANTS} plants each.</>}
          </p>
          <button onClick={() => start(help)} className="mt-2 w-full rounded-lg bg-emerald-700 px-3 py-2 font-medium text-white hover:bg-emerald-800">Start next to your {help.name}</button>
        </div>
      ))}
    </div>
  );
}
