import { TrialButton } from '../components/game/TrialButton';
import { useMemo, useRef, useState } from 'react';
import { ACTION_STYLE } from '../components/game/actionStyle';
import { Game } from '../components/game/Game';
import { Crumbs } from '../components/game/Crumbs';
import type { Shelf } from '../components/game/Game';
import { archiveWorld } from './archiveWorld';
import { MissionEnd } from '../components/game/MissionEnd';
import { StoryLevels, StoryMap } from '../components/game/StoryMap';
import { useDataset } from '../hooks/useDataset';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { beginStep, campaignBoard, eventsOf, finishStep, isStepDone, newCampaign, restartStoryLevel, restartStoryPatch, retryStep, route, stepOf, turnsIn, validStoryProgress } from '../lib/campaign';
import { eventEffect } from '../lib/events';
import { blockedStoryCampaign, hasOlderStoryCampaign, hasStoredCampaign, readCampaign, readStoryCampaign, saveCampaign, saveStoryCampaign } from '../lib/gameStorage';
import type { CampaignSave } from '../lib/gameStorage';
import { stateAt, timelineOf } from '../lib/timeline';
import type { Campaign } from '../types';

const PRIMARY = 'w-full rounded-lg bg-emerald-700 px-3 py-2.5 font-medium text-white hover:bg-emerald-800';
/** A longer pause than this is time away, not time to think */
const LONGEST_THOUGHT = 60;
/** From this many turns on, a mission that went wrong can be left behind */
const CAN_LEAVE_AFTER = 35;

const minutes = (seconds: number) => Math.max(1, Math.round(seconds / 60));
const count = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`;

/** The missions of a campaign, one after another, on patches that stay */
function CampaignGame({ campaign, story = false }: { campaign: Campaign; story?: boolean }) {
  const { species, symbiosis, decks: normalDecks, storyDecks } = useDataset();
  const { preferences, setPreferences } = useUserPreferences();
  const decks = story ? storyDecks : normalDecks;
  const readSave = story ? readStoryCampaign : readCampaign;
  const writeSave = story ? saveStoryCampaign : saveCampaign;
  const data = useMemo(() => ({ species, symbiosis, decks }), [species, symbiosis, decks]);
  const [save, setSave] = useState<CampaignSave>(() => readSave(campaign.id) ?? newCampaign(campaign));
  const [isAsking, setAsking] = useState(false);
  const [error, setError] = useState(false);
  const [storyView, setStoryView] = useState<'levels' | 'map' | 'game'>('levels');
  // Counts tries of a mission, as the game begins again on the same board
  const [tries, setTries] = useState(0);
  // The player gives up on the mission, and still decides for the valley
  const [isLeaving, setLeaving] = useState(false);
  // Turns of this mission, looked up when the help below the game is opened
  const [turnsSoFar, setTurnsSoFar] = useState(0);
  const lastMove = useRef<number | null>(null);
  const keep = (next: CampaignSave) => {
    setLeaving(false);
    setTurnsSoFar(0);
    writeSave(next);
    setSave(next);
    window.scrollTo(0, 0);
  };
  const step = stepOf(campaign, save);
  const game = step && save.isPlaying ? save.games[step.place] : undefined;
  const board = useMemo(() => (step && game ? campaignBoard(campaign, step.place, game, data) : null), [campaign, step, game, data]);
  const nameOfPlace = (id: string) => decks.find(d => d.id === id)?.name ?? id;
  /** The save as it is now: moves are written straight to storage */
  const latest = () => readSave(campaign.id) ?? save;

  const begin = (place?: string) => {
    if (story && save.isPlaying) {
      setStoryView('game');
      return;
    }
    const next = beginStep(campaign, save, data, preferences.level, place);
    if (!next) { setError(true); return; }
    setError(false);
    if (story) setStoryView('game');
    lastMove.current = null;
    keep(next);
  };

  if (story && (blockedStoryCampaign(campaign.id) || !validStoryProgress(campaign, save))) {
    return <p role="alert">This campaign save cannot be opened. It has been kept unchanged.</p>;
  }

  const startOver = (
    <div className="rounded-lg border border-stone-200 bg-white p-4">
      {isAsking ? (
        <>
          <p role="status"><strong>Give up this year?</strong> Both patches and your choices go, and can’t be brought back. Your other games stay.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => setAsking(false)} className={`${ACTION_STYLE} px-3 py-2`}>Keep it</button>
            <button onClick={() => { setAsking(false); saveCampaign(null); setSave(newCampaign(campaign)); window.scrollTo(0, 0); }} className="rounded-lg bg-red-700 px-3 py-2 font-medium text-white hover:bg-red-800">Start the year over</button>
          </div>
        </>
      ) : <button onClick={() => setAsking(true)} className={`${ACTION_STYLE} px-3 py-2`}>Start the year over</button>}
    </div>
  );

  if (!readSave(campaign.id) && hasStoredCampaign(story)) {
    return <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm">This saved campaign can’t be replayed. It has not been replaced.</p>;
  }

  if (step && save.isPlaying && (!story || storyView === 'game')) {
    if (!board || !timelineOf(board, game!.moves)) {
      return <div className="space-y-4"><p className="rounded-lg border border-stone-200 bg-white p-4">{story ? 'This campaign can’t be continued. Your saved game has been kept.' : 'This year was begun with an older version of the game, and can’t be continued. Sorry.'}</p>{!story && startOver}</div>;
    }
    const shelf: Shelf = {
      read: () => latest().games[step.place].moves,
      save: moves => {
        const [was, now] = [latest(), Date.now()];
        const spent = lastMove.current === null ? 0 : Math.min(LONGEST_THOUGHT, (now - lastMove.current) / 1000);
        lastMove.current = now;
        writeSave({ ...was, seconds: was.seconds + spent, games: { ...was.games, [step.place]: { ...was.games[step.place], moves } } });
      },
      best: () => 0,
      saveBest: state => state.long!.wishes,
    };
    const finish = (choice?: string) => {
      const now = latest();
      const line = timelineOf(board, now.games[step.place].moves)!;
      keep(finishStep(step, now, board, stateAt(line), choice));
      if (story) setStoryView('map');
    };
    const finishBeat = () => {
      const now = latest();
      const line = timelineOf(board, now.games[step.place].moves)!;
      const completed = finishStep(step, now, board, stateAt(line));
      const next = beginStep(campaign, completed, data, preferences.level);
      if (!next) { keep(completed); setError(true); return; }
      keep(next);
    };
    const turnsNow = () => turnsIn(latest().games[step.place].moves.slice(save.from));
    if (isLeaving) {
      const state = stateAt(timelineOf(board, latest().games[step.place].moves)!);
      return (
        <div className="space-y-4">
          <button onClick={() => setLeaving(false)} className={`${ACTION_STYLE} px-3 py-2 text-sm`}>← Keep playing this mission</button>
          <MissionEnd campaign={campaign} step={step} state={state} board={board} turns={turnsNow()} nameOfPlace={nameOfPlace} onNext={finish} isLeft />
        </div>
      );
    }
    return (
      <div className="space-y-4">
        {story && <button onClick={() => setStoryView('map')} className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium hover:bg-stone-50">← Back to the level map</button>}
        <div>
          <p className="text-sm text-stone-600">{step.season}{!story && ` · mission ${save.done + 1} of ${campaign.steps.length}`} · {nameOfPlace(step.place)}</p>
          <h1 className="text-2xl font-bold text-stone-800"><span aria-hidden="true">{step.icon}</span> {step.name}</h1>
        </div>
        <Game
          key={`${step.id}/${tries}`}
          board={board}
          goal={null}
          shelf={shelf}
          place={step.place}
          mode="wild"
          world={story ? undefined : () => archiveWorld(step.place, [])}
          mission={{
            from: save.from,
            isDone: state => isStepDone(step, state),
            end: state => {
              const next = route(campaign, save.pondFirst)[save.done + 1];
              if (story && next?.place === step.place && !step.choice) return <section aria-label="Beat complete" className="space-y-3 rounded-xl border border-emerald-700 bg-white p-4 text-sm">
                <p>{step.after}</p>
                <p className="text-xs text-stone-600">Your patch stays as it is. Only the goals change.</p>
                <button onClick={finishBeat} className={PRIMARY}>Continue to {next.name}</button>
              </section>;
              const moves = latest().games[step.place].moves;
              const line = story ? timelineOf(board, moves) : undefined;
              if (story && !line) throw new Error('The story mission moves could not be replayed.');
              return <MissionEnd campaign={campaign} step={step} state={state} board={board}
                turns={story ? turnsIn(moves) : turnsNow()} nameOfPlace={nameOfPlace} onNext={finish} story={story} line={line ?? undefined} />;
            },
          }}
        />
        <details key={`help/${step.id}/${tries}`} onToggle={() => setTurnsSoFar(turnsNow())} className="text-sm text-stone-700">
          <summary className="cursor-pointer font-medium text-emerald-700">Is this mission going wrong?</summary>
          <div className="mt-2 space-y-2 rounded-lg border border-stone-200 bg-white p-3">
            <button onClick={() => { keep(retryStep(step, latest())); setTries(n => n + 1); }} className={`${ACTION_STYLE} px-3 py-2`}>↺ Try it again from its first turn</button>
            {!story && <><p>After {CAN_LEAVE_AFTER} turns you can also leave it as it is. What is not done waits for your next visit here.</p>
              <button onClick={() => { setLeaving(true); window.scrollTo(0, 0); }} disabled={turnsSoFar < CAN_LEAVE_AFTER} className={`${ACTION_STYLE} px-3 py-2`}>Move on anyway</button></>}
          </div>
        </details>
      </div>
    );
  }

  if (story) {
    const hasProgress = save.done > 0 || Object.keys(save.games).length > 0;
    return <div className="space-y-4 text-sm text-stone-700"><Crumbs />
      {hasOlderStoryCampaign(campaign.id) && <p role="status">The story campaign has changed. Start again on the new map; your old campaign save has been kept separately.</p>}
      {storyView === 'map' ? <StoryMap campaign={campaign} decks={decks} games={save.games} done={save.done}
        onBegin={begin} pondFirst={save.pondFirst} onBack={() => setStoryView('levels')} hasProgress={hasProgress}
        drawing={preferences.storyMapDrawing}
        onDrawingChange={drawing => setPreferences({ ...preferences, storyMapDrawing: drawing })}
        onRestartPatch={place => keep(restartStoryPatch(campaign, latest(), place))}
        onRestartLevel={() => { const fresh = restartStoryLevel(campaign); writeSave(fresh); setSave(fresh); setStoryView('levels'); }} />
        : <StoryLevels campaign={campaign} hasProgress={hasProgress} done={save.done} onOpen={() => setStoryView('map')}
          onRestart={() => { writeSave(null); const fresh = newCampaign(campaign); setSave(fresh); }} />}
      {error && <p role="alert">This patch could not be opened. Your saved game has been kept.</p>}
    </div>;
  }

  const news = step ? eventsOf(step, save.chosen) : [];
  const allMoves = Object.values(save.games).flatMap(g => g.moves);
  const patches = step ? [] : Object.entries(save.games).flatMap(([place, g]) => {
    const theirs = campaignBoard(campaign, place, g, data);
    const line = theirs && timelineOf(theirs, g.moves);
    return line ? [{ place, state: stateAt(line), animals: stateAt(line).patch.filter(id => theirs.needs.has(id)).length }] : [];
  });
  return (
    <div className="space-y-4 text-sm text-stone-700">
      <div>
        <Crumbs />
        <h1 className="mt-1 text-2xl font-bold text-stone-800">{campaign.name}</h1>
        <p>{campaign.about}</p>
      </div>
      {step ? (
        <section aria-label="Next mission" className="space-y-3 rounded-xl border border-emerald-700 bg-white p-4">
          <div>
            <p>{step.season} · mission {save.done + 1} of {campaign.steps.length} · {nameOfPlace(step.place)}</p>
            <h2 className="text-xl font-bold text-stone-900"><span aria-hidden="true">{step.icon}</span> {step.name}</h2>
          </div>
          <p>{step.before}</p>
          {news.length > 0 && (
            <div>
              <h3 className="font-semibold text-stone-900">{save.games[step.place] ? 'Since your last visit' : 'Before you begin'}</h3>
              <ul className="mt-1 space-y-2">
                {news.map(({ event, about, source }) => (
                  <li key={event} className="rounded-lg bg-stone-100 p-3">
                    {about} {source && <a href={source} target="_blank" rel="noopener noreferrer" className="underline">Source ↗</a>} <strong>{eventEffect(event)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button onClick={() => begin()} className={PRIMARY}>{save.games[step.place] ? 'Go back there' : 'Begin'}</button>
        </section>
      ) : (
        <section aria-label="The year is over" className="space-y-3 rounded-xl border border-emerald-700 bg-white p-4">
          <h2 className="text-xl font-bold text-stone-900"><span aria-hidden="true">🏞️</span> The year is over</h2>
          <p>{campaign.end}</p>
          <ul className="space-y-1">
            {patches.map(({ place, state, animals }) => <li key={place}><strong>{nameOfPlace(place)}:</strong> {state.patch.length} species, {animals} of them animals. {state.lost.length} lost along the way.</li>)}
          </ul>
          <p>You played {count(turnsIn(allMoves), 'turn')} in about {count(minutes(save.seconds), 'minute')}. This is a trial, so tell us: was it too long, too short, and which mission made you think?</p>
        </section>
      )}
      <section aria-label="The year">
        <h2 className="mb-2 font-semibold text-stone-900">The year</h2>
        <ol className="space-y-2">
          {campaign.steps.map((s, i) => {
            const chosen = s.choice?.options.find(o => save.chosen.includes(o.id));
            return (
              <li key={s.id} aria-current={i === save.done ? 'step' : undefined} className={`flex gap-3 rounded-lg border p-3 ${i === save.done ? 'border-emerald-700 bg-emerald-50' : 'border-stone-200 bg-white'}`}>
                <span aria-hidden="true" className="text-lg">{i < save.done ? '✅' : s.icon}</span>
                <span>
                  <strong className="text-stone-900">{s.season}: {s.name}</strong><br />{nameOfPlace(s.place)}
                  {i < save.done && <span className="sr-only">, done</span>}
                  {i < save.done && chosen && <><br /><span className="text-stone-600">You chose: {chosen.name}</span></>}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
      {(save.done > 0 || allMoves.length > 0) && startOver}
    </div>
  );
}

/** A trial, turned on in Settings */
export default function CampaignPage() {
  const { campaigns, decks } = useDataset();
  const { preferences } = useUserPreferences();
  const campaign = campaigns.find(c => c.steps.every(s => decks.some(d => d.id === s.place)));
  if (!campaign) return <p className="py-8 text-center text-sm text-stone-500">There is no campaign to play yet. Turn on the 0-base pack in Settings.</p>;
  if (!preferences.betaCampaign) {
    return <p className="py-8 text-center text-sm text-stone-600">Bring the creek back is a campaign trial.<br /><TrialButton trial="betaCampaign" /></p>
  }
  return <CampaignGame key={campaign.id} campaign={campaign} />;
}

export function StoryCampaignPage() {
  const { storyCampaigns, storyDecks } = useDataset();
  const campaign = storyCampaigns.find(c => c.steps.every(s => storyDecks.some(d => d.id === s.place)));
  if (!campaign) return <p className="py-8 text-center text-sm text-stone-600">The story campaign is coming soon.</p>;
  return <CampaignGame key={campaign.id} campaign={campaign} story />;
}
