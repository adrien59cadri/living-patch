import { useState } from 'react';
import { STEP_POINTS, TURNS, costOf, linksOf, nameOf, play, scoreOf, startGame } from '../../lib/game';
import type { Board } from '../../lib/game';
import { GUIDE_CHAIN } from '../../lib/guide';
import { AboutSheet } from './AboutSheet';
import { Details } from './Details';
import { Hand } from './Hand';
import { WebView } from './WebView';

interface Props { board: Board; onDone: () => void }

/** The first game: three turns that teach plant, plant eater and hunter by doing it. */
export function Guide({ board, onDone }: Props) {
  const [state, setState] = useState(() => startGame(board));
  const [fresh, setFresh] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const [plant, eater, hunter] = GUIDE_CHAIN.map(id => nameOf(board, id));
  const price = costOf(board, state.patch, GUIDE_CHAIN[Math.min(state.turn, 2)]).total;
  const steps = [
    <>Everything starts with plants. <strong>Add {plant}</strong>: it costs little, and look who is waiting for it.</>,
    <>Now the {eater} has food here. <strong>Add {eater}</strong>. Animals cost more effort ({price}) but earn points.</>,
    <>The {hunter} hunts the {eater}. <strong>Add {hunter}</strong>: the higher in the food chain, the more points.</>,
  ];
  const done = state.turn >= steps.length;

  const add = (id: string) => {
    setReading(null);
    setSelected(null);
    // Each step is a whole turn, so there is enough effort for the next
    setState(play(board, play(board, state, { type: 'add', id }), { type: 'end' }));
    setFresh(id);
  };

  return (
    <div className="space-y-3">
      <section aria-label="Guided game" aria-live="polite" className="rounded-xl border border-emerald-300 bg-white p-3 text-sm text-stone-800">
        <p className="mb-1 flex items-baseline justify-between gap-3 text-xs text-stone-600">
          <span>{done ? 'Guided game finished' : `Your first patch · step ${state.turn + 1} of ${steps.length}`}</span>
          {!done && <button onClick={onDone} className="shrink-0 py-1 text-emerald-700 underline">Skip</button>}
        </p>
        {done ? (
          <>
            <p className="text-lg font-bold text-stone-900">A food chain of three!</p>
            <p className="mt-1">
              That is {scoreOf(board, state.patch).total} points: {STEP_POINTS[1]} for the {eater}, {STEP_POINTS[2]} for
              the {hunter}, and 1 for each link. Lose the {plant} and both would leave.
            </p>
            <p className="mt-2">
              In the real game you have {TURNS} turns, and can do several things in each. The land needs you too: keep the deer few, pull
              out invasive plants, and get ready for a flood, a drought or blight. You always see what is coming.
            </p>
            <button onClick={onDone} className="mt-3 w-full rounded-lg bg-emerald-700 py-2.5 font-medium text-white hover:bg-emerald-800">
              Play today's patch
            </button>
          </>
        ) : <p className="text-base leading-6">{steps[state.turn]}</p>}
      </section>
      <WebView board={board} state={state} fresh={fresh} selected={selected} onSelect={setSelected} />
      {selected && linksOf(board, state.patch, selected).length > 0 && (
        <div className="rounded-lg bg-stone-100 p-3 text-sm text-stone-800"><Details board={board} state={state} id={selected} /></div>
      )}
      {!done && <Hand board={board} state={state} onRead={setReading} onAdd={add} />}
      {reading && (
        <AboutSheet key={reading} board={board} state={state} id={reading} over={done} onClose={() => setReading(null)} onAdd={add}>
          <Details board={board} state={state} id={reading} />
        </AboutSheet>
      )}
    </div>
  );
}
