import { useState } from 'react';
import type { ReactNode } from 'react';
import { play, startGame } from '../../lib/game';
import { nameOf } from '../../lib/ground';
import { HERD_EATS } from '../../lib/herd';
import { FENCE_COST, TURNS, WISH_BONUS } from '../../lib/numbers';
import { canDo, costOf, priceOf } from '../../lib/prices';
import { linksOf, totalOf } from '../../lib/score';
import type { Board, Move } from '../../lib/board';
import { GUIDE_CHAIN, GUIDE_START, GUIDE_STEPS, guideStep } from '../../lib/guide';
import type { GuideStep } from '../../lib/guide';
import { AboutSheet } from './AboutSheet';
import { ACTION_STYLE } from './actionStyle';
import { Details } from './Details';
import { Hand } from './Hand';
import { Land } from './Land';
import { WebView } from './WebView';

interface Props { board: Board; onDone: () => void; /** What the button at the end says */ next: string }

/** The first game: two turns that teach adding species, ending a turn, and answering the deer, by doing it. */
export function Guide({ board, onDone, next }: Props) {
  const [state, setState] = useState(() => startGame(board));
  const [fresh, setFresh] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const [plant, eater, hunter] = GUIDE_CHAIN.map(id => nameOf(board, id));
  const [tree, resident] = GUIDE_START.map(id => nameOf(board, id));
  const step = guideStep(board, state);
  const priceTo = (id: string) => costOf(board, state, id).total;

  const words: Record<GuideStep, ReactNode> = {
    plant: <>Everything starts with plants. <strong>Add {plant}</strong>: it costs 1 effort, and look who is waiting for it.</>,
    eater: <>Now the {eater} has food here. <strong>Add {eater}</strong>. You can do as much in a turn as you have effort for.</>,
    end: <>The {hunter} hunts the {eater}, but it costs {priceTo(GUIDE_CHAIN[2])} and you have {state.effort}. <strong>End the turn</strong> to gain more.</>,
    hunter: <>Now you can afford it. <strong>Add {hunter}</strong>: the higher in the food chain, the more points.</>,
    'end again': <>A food chain of three! Your effort is used up, so <strong>end the turn</strong>. Keep an eye on the deer.</>,
    deer: (
      <>
        There are {HERD_EATS[0]} deer now, and they will eat the {tree}. Then the {resident} would have nothing to eat and leave.{' '}
        <strong>Reduce the herd</strong>, or <strong>tap the {tree} to fence it</strong>.
      </>
    ),
  };

  const move = (m: Move) => {
    setReading(null);
    setSelected(null);
    setState(play(board, state, m));
    setFresh(m.type === 'add' ? m.id : null);
  };

  const fence: Move | null = step === 'deer' && selected ? { type: 'fence', id: selected } : null;
  return (
    <div className="space-y-3">
      <section aria-label="Guided game" aria-live="polite" className="rounded-xl border border-emerald-300 bg-white p-3 text-sm text-stone-800">
        <p className="mb-1 flex items-center justify-between gap-3 text-xs text-stone-600">
          <span>{step ? `Skirmish: your first patch · step ${GUIDE_STEPS.indexOf(step) + 1} of ${GUIDE_STEPS.length}` : 'Guided game finished'}</span>
          {step && <button onClick={onDone} className={`${ACTION_STYLE} shrink-0 px-3 py-1.5`}>Skip</button>}
        </p>
        {step ? <p className="text-base leading-6">{words[step]}</p> : (
          <>
            <p className="text-lg font-bold text-stone-900">The {tree} is safe, and so is the {resident}!</p>
            <p className="mt-1">
              Your patch is worth {totalOf(board, state)} points: animals earn more the higher they are in a food chain, and every link earns 1.
              {state.fenced.length > 0 ? ' A fence lasts all game, but protects one plant.' : ' A smaller herd spares every plant, but it grows back.'}
            </p>
            <p className="mt-2">In a full Skirmish patch you have {TURNS} turns, and three more things to think about:</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              <li><strong>Invasive plants</strong> arrive twice, and spread until you pull them out</li>
              <li><strong>A flood, a drought or blight</strong> comes late. You always see what is coming</li>
              <li><strong>A wish</strong>, different each day, is worth {WISH_BONUS} points</li>
            </ul>
            <button onClick={onDone} className="mt-3 w-full rounded-lg bg-emerald-700 py-2.5 font-medium text-white hover:bg-emerald-800">
              {next}
            </button>
          </>
        )}
      </section>
      {step === 'deer' && <Land board={board} state={state} onMove={move} only={['deer']} />}
      <WebView board={board} state={state} fresh={fresh} selected={selected} onSelect={setSelected} />
      {selected && linksOf(board, state.patch, selected).length > 0 && (
        <div className="rounded-lg bg-stone-100 p-3 text-sm text-stone-800">
          <Details board={board} state={state} id={selected} />
          {fence && priceOf(board, state, fence) !== null && (
            <button
              onClick={() => move(fence)}
              disabled={!canDo(board, state, fence)}
              className={`${ACTION_STYLE} mt-2 px-3 py-2`}
            >
              Fence it · {FENCE_COST}
            </button>
          )}
        </div>
      )}
      {step && step !== 'deer' && (
        <Hand
          board={board}
          state={state}
          onRead={setReading}
          onAdd={id => move({ type: 'add', id })}
          onEnd={step === 'end' || step === 'end again' ? () => move({ type: 'end' }) : undefined}
        />
      )}
      {reading && (
        <AboutSheet key={reading} board={board} state={state} id={reading} over={!step} onClose={() => setReading(null)} onAdd={id => move({ type: 'add', id })}>
          <Details board={board} state={state} id={reading} />
        </AboutSheet>
      )}
    </div>
  );
}
