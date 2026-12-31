import { useEffect, useRef, useState } from 'react';
import { effectsOf } from '../../lib/campaign';
import { goalsNow } from '../../lib/chapters';
import { eventEffect } from '../../lib/events';
import type { Board, GameState } from '../../lib/board';
import type { Timeline } from '../../lib/timeline';
import type { Campaign, CampaignStep } from '../../types';
import { StoryMissionSummary } from './StoryMissionSummary';

interface Props {
  campaign: Campaign;
  step: CampaignStep;
  board: Board;
  state: GameState;
  turns: number;
  nameOfPlace: (id: string) => string;
  onNext: (choice?: string) => void;
  /** The player moves on without having met every goal */
  isLeft?: boolean;
  story?: boolean;
  line?: Timeline;
}

/** The end of a mission, with the decision for the valley that comes after it */
export function MissionEnd({ campaign, step, board, state, turns, nameOfPlace, onNext, isLeft = false, story = false, line }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const done = useRef<HTMLButtonElement>(null);
  const [choice, setChoice] = useState<string | null>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  if (story && !line) throw new Error('The story mission summary needs its replay.');
  const animals = state.patch.filter(id => board.needs.has(id)).length;
  return (
    <section aria-label="End of the mission" className="space-y-3 rounded-xl border border-emerald-700 bg-white p-4 text-sm text-stone-800">
      <div>
        <h2 ref={heading} tabIndex={-1} className="text-xl font-bold text-stone-900 outline-none"><span aria-hidden="true">{step.icon}</span> {isLeft ? 'Moving on from' : 'Mission complete:'} {step.name}</h2>
        <p className="mt-1">{isLeft ? 'Not everything worked out, as in real restoration. The land stays as it is until you come back.' : step.after}</p>
        {story && <button onClick={() => done.current?.scrollIntoView({ block: 'center' })} className="mt-2 text-xs font-medium text-emerald-700 underline">Jump to the end of this page ↓</button>}
      </div>
      {!story && <ul>{goalsNow(board, state).map(goal => <li key={goal.text}>{goal.met ? <span role="img" aria-label="Met" className="text-emerald-700">☑</span> : <span role="img" aria-label="Not met">☐</span>} {goal.text}</li>)}</ul>}
      {story && line && <StoryMissionSummary board={board} line={line} />}
      <p>{state.patch.length} species live here now, {animals} of them animals. It took you {turns} turn{turns === 1 ? '' : 's'}.</p>
      {step.choice && (
        <fieldset>
          <legend className="font-semibold text-stone-900">{step.choice.ask}</legend>
          <div className="mt-2 space-y-2">
            {step.choice.options.map(o => (
              <label key={o.id} className={`flex cursor-pointer gap-2 rounded-lg border p-3 ${choice === o.id ? 'border-emerald-700 bg-emerald-50' : 'border-stone-300'}`}>
                <input type="radio" name="choice" checked={choice === o.id} onChange={() => setChoice(o.id)} className="mt-1 self-start accent-emerald-700" />
                <span>
                  <strong><span aria-hidden="true">{o.icon}</span> {o.name}</strong><br />{o.about}
                  {effectsOf(campaign, o.id).map(({ place, event, spares }) => (
                    <span key={event} className="mt-1 block text-stone-700">{spares ? `If you don’t, on your next visit to the ${nameOfPlace(place)}:` : `${nameOfPlace(place)}:`} {eventEffect(event)}</span>
                  ))}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <button ref={done} onClick={() => onNext(choice ?? undefined)} disabled={!!step.choice && !choice} className="w-full rounded-lg bg-emerald-700 px-3 py-2.5 font-medium text-white hover:bg-emerald-800 disabled:bg-stone-200 disabled:text-stone-600">
        {step.choice && !choice ? 'Choose one to go on' : story ? 'Back to the map' : 'Go on with the year'}
      </button>
      <p className="text-center text-xs text-stone-600">After this the mission can’t be undone. Your patch stays as it is until you come back.</p>
    </section>
  );
}
