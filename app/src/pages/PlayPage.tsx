import { useEffect, useMemo, useRef, useState } from 'react';
import { useDataset } from '../hooks/useDataset';
import {
  AWAY_COST, COST_PER_STEP, COVER_POINTS, CULL_COST, CULL_SIZE, GROWS_IN, MOST_STRENGTH, FENCE_COST, HELD_BONUS, HERD_EATS, HERD_GROWS_EVERY, PROTECT_COST,
  KEYSTONE_LINKS, PILLAR_BONUS, PILLAR_LINKS, REGROWS_AFTER, STEP_POINTS, SWAP_COST, THREATENED_BONUS, TURNS, VOLUNTEER_COST, WISH_BONUS,
  atLevel, canDo, chainSteps, dailySeed, effortPerTurn, isOver, nameOf, play, priceOf, replay, startGame, startingEffort, totalOf,
} from '../lib/game';
import type { Move, Puzzle } from '../lib/game';
import { isNewPlayer, readBest, readLevel, readMoves, readPlace, readSeed, readSteps, saveBest, saveGame, saveGuideDone, saveLevel, savePlace, saveSeed } from '../lib/gameStorage';
import { LEVELS } from '../lib/levels';
import type { LevelId } from '../lib/levels';
import { placesFor, puzzleFrom, puzzleIn } from '../lib/places';
import type { Place } from '../lib/places';
import { guideBoard } from '../lib/guide';
import { SETBACKS } from '../lib/setbacks';
import { ACTION_STYLE } from '../components/game/actionStyle';
import { AboutSheet } from '../components/game/AboutSheet';
import { CopyLog } from '../components/game/CopyLog';
import { Details } from '../components/game/Details';
import { Guide } from '../components/game/Guide';
import { Hand } from '../components/game/Hand';
import { Land } from '../components/game/Land';
import { Result } from '../components/game/Result';
import { ScoreBar } from '../components/game/ScoreBar';
import type { Gain } from '../components/game/ScoreBar';
import { MovePoints, ScoreTable, TurnList } from '../components/game/Points';
import { movesOf } from '../lib/points';
import { LearnMore } from '../components/game/LearnMore';
import { LESSONS } from '../lib/lessons';
import type { LessonId } from '../lib/lessons';
import { ShareGame, PasteGame } from '../components/game/ShareGame';
import { Replay } from '../components/game/Replay';
import { movesFromSteps } from '../lib/shareCode';
import type { Action, SharedGame, Step } from '../lib/shareCode';
import { WishLine } from '../components/game/WishLine';
import { WebView } from '../components/game/WebView';

/** Where the game is set. A choice once the loaded data covers more than one place. */
function PlacePicker({ places, place, onChange }: { places: Place[]; place: Place; onChange: (id: string) => void }) {
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-stone-600">
      <span aria-hidden="true">📍</span>
      {places.length > 1 ? (
        <select
          aria-label="Place"
          value={place.id}
          onChange={e => onChange(e.target.value)}
          className="rounded-lg border border-stone-300 bg-white py-1.5 pl-2 pr-8 font-medium text-stone-800"
        >
          {places.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      ) : <strong className="font-medium text-stone-800">{place.name}</strong>}
      <span>{place.near} · {place.species.length} species</span>
    </p>
  );
}

/** How much effort there is to spend. Each level keeps its own game, so changing it loses nothing. */
function LevelPicker({ level, onChange }: { level: LevelId; onChange: (id: LevelId) => void }) {
  return (
    <div role="group" aria-label="How hard" className="mt-2 flex gap-2">
      {(Object.keys(LEVELS) as LevelId[]).map(id => (
        <button
          key={id}
          aria-pressed={id === level}
          onClick={() => onChange(id)}
          className={`flex-1 py-1.5 text-sm leading-5 ${id === level ? 'rounded-lg border border-emerald-700 bg-emerald-700 font-medium text-white' : ACTION_STYLE}`}
        >
          {LEVELS[id].name} <span className="block text-xs font-normal">+{effortPerTurn(id)} effort a turn</span>
        </button>
      ))}
    </div>
  );
}

function Game({ puzzle, day }: { puzzle: Puzzle; day: string }) {
  const { board, goal } = puzzle;
  const [game, setGame] = useState(() => {
    const moves = readMoves(day, board.seed);
    const state = replay(board, moves);
    return state ? { state, moves } : { state: startGame(board), moves: [] };
  });
  // Everything done, for sharing the game. One saved before this was kept has its moves only
  const [steps, setSteps] = useState<Step[]>(() => {
    const saved = readSteps(day, board.seed);
    return movesFromSteps(saved).length === game.moves.length ? saved : game.moves.map(action => ({ action, wait: 0 }));
  });
  const lastActed = useRef(0);
  useEffect(() => { lastActed.current = Date.now(); }, []);
  const keep = (moves: Move[], action: Action) => {
    const now = Date.now();
    const all = [...steps, { action, wait: Math.min(9999999, Math.max(0, Math.round((now - lastActed.current) / 1000))) }];
    lastActed.current = now;
    setSteps(all);
    saveGame(day, board.seed, moves, all);
  };
  // Only what was just played animates, not a game restored after a refresh
  const [last, setLast] = useState<{ fresh: string | null; gain: Gain } | null>(null);
  const [undone, setUndone] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const [best, setBest] = useState(() => readBest(board.seed));
  const { state } = game;
  const records = useMemo(() => movesOf(board, game.moves), [board, game.moves]);
  const latest = game.moves.length > 0 && !undone ? records[records.length - 1] : null;
  const top = useRef<HTMLDivElement>(null);
  const over = isOver(state);
  const total = totalOf(board, state);
  const shown = selected && state.patch.includes(selected) ? selected : null;

  // Once play starts, give the space above the score to the web
  const started = last !== null;
  useEffect(() => {
    if (!started) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    top.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  }, [started]);

  // After a loss, show what caused it, wherever the page was scrolled to
  const lostNow = last !== null && !undone && !over && (latest?.chains.length ?? 0) > 0 ? game.moves.length : 0;
  useEffect(() => {
    if (lostNow > 0) top.current?.scrollIntoView();
  }, [lostNow]);

  const move = (m: Move) => {
    const next = play(board, state, m);
    if (next === state) return;
    const moves = [...game.moves, m];
    const after = totalOf(board, next);
    const fresh = m.type === 'add' && next.patch.includes(m.id) ? m.id : null;
    const step = fresh ? chainSteps(board, next.patch).get(fresh)! : 0;
    const label = next.wished ? 'Your wish came true!' : next.held && !state.held ? 'Your patch held!' : step >= 2 ? `Food chain of ${step + 1}!` : null;
    setGame({ state: next, moves });
    setLast({ fresh, gain: { points: after - total, label: after > total ? label : null, key: moves.length } });
    setSelected(null);
    setUndone(false);
    keep(moves, m);
    if (isOver(next)) setBest(saveBest(board.seed, after));
  };

  // One move back, for a slip or a second thought. Not further, or the cards to come would be no secret
  const undo = () => {
    const moves = game.moves.slice(0, -1);
    const state = replay(board, moves);
    if (!state) return;
    setGame({ state, moves });
    setLast({ fresh: null, gain: { points: 0, label: null, key: -1 } });
    setSelected(null);
    setUndone(true);
    keep(moves, { type: 'undo' });
  };

  const restart = () => {
    setGame({ state: startGame(board), moves: [] });
    setLast(null);
    setSelected(null);
    setSteps([]);
    lastActed.current = Date.now();
    saveGame(day, board.seed, [], []);
  };

  return (
    <div ref={top} className={`scroll-mt-[49px] space-y-3 ${started ? 'min-h-[calc(100dvh-49px)]' : ''}`}>
      <ScoreBar board={board} state={state} goal={goal} total={total} best={best} gain={last?.gain ?? null} />
      {(latest || undone) && (
        <section aria-label="Last move" aria-live="polite" className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800">
          {latest
            ? <MovePoints record={latest} showTurn undo={last && !over && <button onClick={undo} className={`${ACTION_STYLE} px-3 py-1`}>Undo</button>} />
            : <p>Move taken back.</p>}
        </section>
      )}
      <WishLine board={board} state={state} onRead={setReading} />
      {!over && <Land board={board} state={state} onMove={move} />}
      <WebView board={board} state={state} fresh={last?.fresh ?? null} selected={shown} onSelect={setSelected} />

      {shown ? (
        <div aria-live="polite" className="rounded-lg bg-stone-100 p-3 text-sm text-stone-800">
          <p className="mb-1 flex items-baseline justify-between gap-3">
            <span className="font-medium text-stone-900">{nameOf(board, shown)}</span>
            <button onClick={() => setReading(shown)} aria-haspopup="dialog" className="shrink-0 text-emerald-700 underline">Read more</button>
          </p>
          <Details board={board} state={state} id={shown} />
          {priceOf(board, state, { type: 'fence', id: shown }) !== null && !over && (
            <button
              onClick={() => move({ type: 'fence', id: shown })}
              disabled={!canDo(board, state, { type: 'fence', id: shown })}
              className={`${ACTION_STYLE} mt-2 px-3 py-2`}
            >
              Fence it · {FENCE_COST}
            </button>
          )}
        </div>
      ) : <p className="text-sm text-stone-600">Tap a species to see its links{!over && ', or to fence a plant'}.</p>}

      {!over && records.length > 0 && (
        <details className="text-sm text-stone-700">
          <summary className="cursor-pointer font-medium text-emerald-700">Game log: every turn, and where your {total} point{total === 1 ? '' : 's'} come from</summary>
          <div className="mt-2 space-y-4 rounded-lg border border-stone-200 bg-white p-3">
            <ScoreTable board={board} state={state} />
            <CopyLog board={board} moves={records} />
            <TurnList moves={records} />
            <ShareGame seed={board.seed} steps={steps} />
          </div>
        </details>
      )}

      {over
        ? (
          <>
            <Result board={board} state={state} goal={goal} moves={records} best={best} justFinished={last !== null} onAgain={restart} />
            <ShareGame seed={board.seed} steps={steps} />
          </>
        )
        : (
          <Hand
            board={board}
            state={state}
            onRead={setReading}
            onAdd={id => move({ type: 'add', id })}
            onSwap={() => move({ type: 'swap' })}
            onEnd={() => move({ type: 'end' })}
          />
        )}

      {reading && (
        <AboutSheet
          key={reading}
          board={board}
          state={state}
          id={reading}
          over={over}
          onClose={() => setReading(null)}
          onAdd={id => { setReading(null); move({ type: 'add', id }); }}
        >
          <Details board={board} state={state} id={reading} />
        </AboutSheet>
      )}

      {state.lost.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-stone-800">Lost</h2>
          <ul className="text-sm text-stone-600">
            {state.lost.map((l, i) => <li key={i}>{nameOf(board, l.id)} {l.reason}</li>)}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function PlayPage() {
  const { species, symbiosis } = useDataset();
  const [today] = useState(() => dailySeed(new Date()));
  const [seed, setSeed] = useState(() => readSeed(today));
  const [replayed, setReplayed] = useState<SharedGame | null>(null);
  const changeSeed = (next: string) => {
    setSeed(next);
    saveSeed(today, next);
  };
  const places = useMemo(() => placesFor(species), [species]);
  const [placeId, setPlaceId] = useState(readPlace);
  const place = places.find(p => p.id === placeId) ?? places[0];
  // A pasted game, shown step by step in place of your own
  const watched = useMemo(() => replayed && puzzleFrom(replayed.seed, places, species, symbiosis), [replayed, places, species, symbiosis]);
  const [level, setLevel] = useState(readLevel);
  const dealt = useMemo(() => (place ? puzzleIn(place, species, symbiosis, seed) : null), [place, species, symbiosis, seed]);
  const puzzle = useMemo(() => dealt && atLevel(dealt, level), [dealt, level]);
  const changeLevel = (id: LevelId) => {
    setLevel(id);
    saveLevel(id);
  };
  const guide = useMemo(() => guideBoard(species, symbiosis), [species, symbiosis]);
  const [guided, setGuided] = useState(isNewPlayer);
  const rules = useRef<HTMLDetailsElement>(null);
  const endGuide = () => {
    saveGuideDone();
    setGuided(false);
    window.scrollTo(0, 0);
  };
  const changePlace = (id: string) => {
    setPlaceId(id);
    savePlace(id);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-stone-800">Build a Patch</h1>
        <p className="text-sm text-stone-600 mt-1">
          Add species that depend on each other. The longer the food chain, the more points.
        </p>
        {place && <PlacePicker places={places} place={place} onChange={changePlace} />}
        {!replayed && !(guided && guide) && <LevelPicker level={level} onChange={changeLevel} />}
        <details ref={rules} className="mt-2 text-sm text-stone-600">
          <summary className="cursor-pointer font-medium text-emerald-700">How to play</summary>
          <div className="mt-2 space-y-2 rounded-lg border border-stone-200 bg-white p-3">
            <p>
              New here?{' '}
              <button onClick={() => { rules.current!.open = false; setGuided(true); }} className={`${ACTION_STYLE} px-3 py-1.5`}>
                Play the guided game
              </button>
              . It takes a minute.
            </p>
            <p>
              You have {TURNS} turns. In each one, spend your effort on as much as you like, then <strong>end the turn</strong>: plants grow,
              deer eat, invasive plants spread, and you gain new effort. What you don't spend is kept.
            </p>
            <p className="font-medium text-stone-800">Bring species in</p>
            <ul className="list-disc pl-5">
              <li><strong>Add</strong> one of the species offered. An animal can only go in if what it needs is already there.</li>
              <li>
                A plant costs 1 effort, an animal that eats plants {1 + COST_PER_STEP}, one that hunts it {1 + 2 * COST_PER_STEP}. A
                threatened species costs 1 more.
              </li>
              <li>
                Each day is set in woods, meadow or by the creek. A plant from elsewhere costs {AWAY_COST.plant} more, an animal{' '}
                {AWAY_COST.animal} more.
              </li>
              <li>An animal costs 1 less for each extra food your patch has for it, so plant what it eats first.</li>
              <li><strong>New cards</strong> cost {SWAP_COST}. <strong>Read more</strong> is free, and <strong>Undo</strong> takes back your last move.</li>
            </ul>
            <p className="font-medium text-stone-800">Let them grow strong</p>
            <ul className="list-disc pl-5">
              <li>
                Every species has up to {MOST_STRENGTH} dots of <strong>strength</strong>. A new one has 1. A plant left in peace roots after {GROWS_IN[0]} turns, with 2 dots,
                and matures after {GROWS_IN[1]} more.
              </li>
              <li><strong>Only a rooted plant feeds a newcomer</strong>, so plant early.</li>
              <li>Harm takes dots. With none left, a species is gone.</li>
              <li>An animal grows stronger when it has two foods here. Without what it needs it loses a dot a turn, then leaves.</li>
            </ul>
            <p className="font-medium text-stone-800">Look after the land</p>
            <ul className="list-disc pl-5">
              <li>
                <strong>Deer</strong> increase by one every {HERD_GROWS_EVERY} turns. From {HERD_EATS[0]} deer they bite a dot off a plant each turn, from {HERD_EATS[1]} off two,
                starting with those they like best. Reduce the herd by {CULL_SIZE} for {CULL_COST}, or tap a plant to fence it for {FENCE_COST}.
              </li>
              <li>
                <strong>Invasive plants</strong> come twice. They take a dot a turn from certain plants and spread each turn, and the longer you wait the more
                it takes to pull them out. A pulled plant is back after {REGROWS_AFTER} turns, unless you add a plant to take its place. With {HERD_EATS[0]} deer or more it
                takes two.
              </li>
              <li>
                <strong>A setback</strong> comes once, late in the game. You can stop a flood or a drought for {PROTECT_COST}.
                <ul className="mt-1 list-none space-y-1">
                  {Object.values(SETBACKS).map(({ id, icon, name, does }) => <li key={id}>{icon} <strong>{name}</strong>: {does}.</li>)}
                </ul>
              </li>
              <li><strong>Volunteers</strong> bring 1 more effort every turn. The first group costs {VOLUNTEER_COST}. You start with {startingEffort(level)} effort and gain {effortPerTurn(level)} a turn.</li>
              <li><strong>Easy</strong> and <strong>Hard</strong> have the same cards, with {LEVELS.easy.effort} or {LEVELS.hard.effort} times the effort.</li>
            </ul>
            <p className="font-medium text-stone-800">Points</p>
            <ul className="list-disc pl-5">
              <li>
                An animal that eats plants is worth {STEP_POINTS[1]}, one that eats that animal {STEP_POINTS[2]}, and the next
                one up {STEP_POINTS[3]}. Plants are worth nothing alone, but everything needs them.
              </li>
              <li>Each link between two species: 1.</li>
              <li>A pillar of your patch: {PILLAR_BONUS}. That is a species with {PILLAR_LINKS} links here, or {KEYSTONE_LINKS} for a keystone species such as white oak.</li>
              <li>A threatened species: {THREATENED_BONUS} extra.</li>
              <li>If the setback strikes and takes nothing: {HELD_BONUS}. After blight, that means every animal still has food. Not if you paid to stop it.</li>
              <li>The wish of the day, if it is true at the end: {WISH_BONUS}. {level === 'hard' ? 'On Hard it is not always possible.' : 'It is always possible.'}</li>
              <li>Each step an invasive plant has spread: {COVER_POINTS} less, until it is out.</li>
              <li>When a species goes, its points and its links go too.</li>
            </ul>
            <p>
              When an animal leaves, others that live on it can go hungry too, so give them more than one source.
              Select a species in your patch to see its links.
            </p>
            <p className="font-medium text-stone-800">What is real, and what is made up</p>
            <ul>
              {(Object.keys(LESSONS) as LessonId[]).map(id => <li key={id}><LearnMore lesson={id} labelled /></li>)}
            </ul>
          </div>
        </details>
      </div>
      {replayed ? <Replay key={JSON.stringify(replayed)} game={replayed} puzzle={watched} onClose={() => setReplayed(null)} /> : guided && guide ? <Guide board={guide} onDone={endGuide} /> : puzzle ? <Game key={puzzle.board.seed} puzzle={puzzle} day={today} /> : (
        <p className="py-8 text-center text-sm text-stone-500">
          The game needs more species. Turn on the Northeast PA pack in Settings.
        </p>
      )}
      {!replayed && !(guided && guide) && <p className="text-xs text-stone-500">
          {seed === today ? "Today's patch is the same for everyone. " : 'This is a practice patch. '}
          <button
            onClick={() => changeSeed(seed === today ? `practice-${Math.random().toString(36).slice(2, 7)}` : today)}
            className={`${ACTION_STYLE} px-3 py-1.5`}
          >
            {seed === today ? 'Practice on a random patch' : "Back to today's patch"}
          </button>
        </p>}
      {!replayed && !(guided && guide) && <PasteGame onOpen={game => { setReplayed(game); window.scrollTo(0, 0); }} />}
      <p className="text-xs text-stone-500">
        The links come from this app's data. The rest is simplified: here, only the deer herd ever eats a species away.
      </p>
    </div>
  );
}
