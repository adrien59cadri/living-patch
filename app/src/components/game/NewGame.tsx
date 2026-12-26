import { useState } from 'react';
import { ACTION_STYLE } from './actionStyle';

/** Starts an endless game over. Asks first, as the old one can't be brought back */
export function NewGame({ onStart }: { onStart: () => void }) {
  const [asking, setAsking] = useState(false);
  const button = `${ACTION_STYLE} px-3 py-1.5`;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-stone-600">
      <p role="status">{asking ? 'Give up this patch? It can’t be brought back.' : 'Your patch is kept between visits.'}</p>
      {asking ? (
        <div className="flex gap-2">
          <button onClick={() => setAsking(false)} className={button}>Keep playing</button>
          <button onClick={() => { setAsking(false); onStart(); }} className={button}>Start over</button>
        </div>
      ) : <button onClick={() => setAsking(true)} className={button}>New game</button>}
    </div>
  );
}
