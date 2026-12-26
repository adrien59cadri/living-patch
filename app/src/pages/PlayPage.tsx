import { useEffect, useMemo, useRef, useState } from 'react';
import { useDataset } from '../hooks/useDataset';
import {
  EATERS_PER_MEAL, HUNT_COST, HUNT_KEEPS, LIVING_BANK, WALL_COST, WALL_TURNS, LONG_INVADER_EVERY, LONG_SETBACK_EVERY, LONG_WISH_EFFORT, RUNAWAY_AT, RUNAWAY_BITE,
  AWAY_COST, BITE, COST_PER_STEP, FOOD_EACH, NEW_ANIMALS, NEW_PLANTS, ROOM, ROOM_AWAY, THRIVING_AT, THRIVING_BONUS, COVER_POINTS, CULL_COST, CULL_SIZE, DRIVES_PEST_OUT, EFFORT_PER_TURN, FENCE_COST, HELD_BONUS, HERD_EATS, PROTECT_COST,
  KEYSTONE_LINKS, PILLAR_BONUS, PILLAR_LINKS, REGROWS_AFTER, STARTING_EFFORT, STEP_POINTS, SWAP_COST, THREATENED_BONUS, TURNS, VOLUNTEER_COST, WISH_BONUS,
  canDo, chainSteps, dailySeed, isOver, nameOf, play, priceOf, replay, startGame, totalOf,
} from '../lib/game';
import type { Board, GameState, Goal, Move } from '../lib/game';
import { readIsLong, readLong, readLongBest, saveIsLong, saveLong, saveLongBest, isNewPlayer, readBest, readMoves, readPlace, readSeed, saveBest, saveGuideDone, saveMoves, savePlace, saveSeed } from '../lib/gameStorage';
import { longGameIn, puzzleIn } from '../lib/decks';
import type { Deck } from '../types';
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
import { WishLine } from '../components/game/WishLine';
import { BetaView, ViewTabs } from '../components/game/BetaViews';
import type { PatchView } from '../components/game/BetaViews';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { WebView } from '../components/game/WebView';

/** Where the game is set. A choice once the loaded data covers more than one place. */
function PlacePicker({ places, place, onChange }: { places: Deck[]; place: Deck; onChange: (id: string) => void }) {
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

/** Where a game is kept, and what counts as its best */
interface Shelf { read: () => Move[]; save: (moves: Move[]) => void; best: () => number; saveBest: (state: GameState) => number }

const shelfOfDay = (board: Board, day: string): Shelf => ({
  read: () => readMoves(day, board.seed),
  save: moves => saveMoves(day, board.seed, moves),
  best: () => readBest(board.seed),
  saveBest: state => (isOver(state) ? saveBest(board.seed, totalOf(board, state)) : readBest(board.seed)),
});
const longShelf = (board: Board, place: string): Shelf => ({
  read: () => readLong(place)?.moves ?? [],
  save: moves => saveLong(place, { seed: board.seed, moves }),
  best: () => readLongBest(place),
  saveBest: state => saveLongBest(place, state.long!.wishes),
});

/** A long game goes on for hundreds of moves, so its log only has the latest */
const LONG_LOG = 40;

/** Without a goal it is a long game, which has no stars and no end. */
function Game({ board, goal, shelf }: { board: Board; goal: Goal | null; shelf: Shelf }) {
  const [game, setGame] = useState(() => {
    const moves = shelf.read();
    const state = replay(board, moves);
    return state ? { state, moves } : { state: startGame(board), moves: [] };
  });
  // Only what was just played animates, not a game restored after a refresh
  const [last, setLast] = useState<{ fresh: string | null; gain: Gain } | null>(null);
  const [undone, setUndone] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const [best, setBest] = useState(shelf.best);
  const { state } = game;
  const records = useMemo(() => movesOf(board, game.moves, board.isLong ? LONG_LOG : Infinity), [board, game.moves]);
  const latest = game.moves.length > 0 && !undone ? records[records.length - 1] : null;
  // The score line the player tapped, to see it alone in the patch. A new move starts over
  const [picked, setPicked] = useState<number | null>(null);
  const shownLines = latest ? latest.lines.filter((l, i) => (picked === null ? (l.points ?? 0) > 0 : i === picked)) : [];
  const litMarks = shownLines.flatMap(l => (l.marks ? [l.marks] : []));
  const earned = new Map<string, number>();
  for (const { marks, points } of shownLines) {
    if (marks?.on && points) earned.set(marks.on, (earned.get(marks.on) ?? 0) + points);
  }
  const { preferences } = useUserPreferences();
  const [chosenView, setView] = useState<PatchView>('web');
  const view = preferences.betaViews ? chosenView : 'web';
  const web = useRef<HTMLDivElement>(null);
  const pick = (line: number | null) => {
    setPicked(line);
    setSelected(null);
    // Only the web lights up lines
    if (line !== null) setView('web');
    if (line !== null) web.current?.scrollIntoView({ block: 'nearest' });
  };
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
    const label = next.wished || (next.long && next.long.wishes > state.long!.wishes) ? 'Your wish came true!' : next.held && !state.held ? 'Your patch held!' : step >= 2 ? `Food chain of ${step + 1}!` : null;
    setGame({ state: next, moves });
    setLast({ fresh, gain: { points: after - total, label: after > total || next.long ? label : null, key: moves.length } });
    setSelected(null);
    setPicked(null);
    setUndone(false);
    shelf.save(moves);
    setBest(shelf.saveBest(next));
  };

  // One move back, for a slip or a second thought. Not further, or the cards to come would be no secret
  const undo = () => {
    const moves = game.moves.slice(0, -1);
    const state = replay(board, moves);
    if (!state) return;
    setGame({ state, moves });
    setLast({ fresh: null, gain: { points: 0, label: null, key: -1 } });
    setSelected(null);
    setPicked(null);
    setUndone(true);
    shelf.save(moves);
  };

  const restart = () => {
    setGame({ state: startGame(board), moves: [] });
    setLast(null);
    setSelected(null);
    setPicked(null);
    shelf.save([]);
  };

  return (
    <div ref={top} className={`scroll-mt-[49px] space-y-3 ${started ? 'min-h-[calc(100dvh-49px)]' : ''}`}>
      <ScoreBar board={board} state={state} goal={goal} total={total} best={best} gain={last?.gain ?? null} />
      {(latest || undone) && (
        <section aria-label="Last move" aria-live="polite" className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800">
          {latest
            ? <MovePoints record={latest} showTurn picked={picked} onPick={pick} undo={last && !over && <button onClick={undo} className={`${ACTION_STYLE} px-3 py-1`}>Undo</button>} />
            : <p>Move taken back.</p>}
        </section>
      )}
      <WishLine board={board} state={state} onRead={setReading} />
      {!over && <Land board={board} state={state} onMove={move} />}
      <div ref={web}>
        {preferences.betaViews && <ViewTabs view={view} onChange={setView} />}
        {view === 'web'
          ? <WebView board={board} state={state} fresh={last?.fresh ?? null} selected={shown} onSelect={setSelected} lit={litMarks} points={earned} />
          : <BetaView view={view} board={board} state={state} moves={game.moves} selected={shown} onSelect={setSelected} />}
      </div>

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
          <summary className="cursor-pointer font-medium text-emerald-700">Game log: {board.isLong ? 'the latest turns' : 'every turn'}, and where your {total} point{total === 1 ? '' : 's'} come from</summary>
          <div className="mt-2 space-y-4 rounded-lg border border-stone-200 bg-white p-3">
            <ScoreTable board={board} state={state} />
            <CopyLog board={board} moves={records} />
            <TurnList moves={records} />
          </div>
        </details>
      )}

      {over && goal
        ? <Result board={board} state={state} goal={goal} moves={records} best={best} justFinished={last !== null} onAgain={restart} />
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
          <h2 className="text-sm font-semibold text-stone-800">{board.isLong ? `Lost lately, ${state.lost.length} in all` : 'Lost'}</h2>
          <ul className="text-sm text-stone-600">
            {(board.isLong ? state.lost.slice(-6).reverse() : state.lost).map((l, i) => <li key={i}>{nameOf(board, l.id)} {l.reason}</li>)}
          </ul>
        </section>
      )}
    </div>
  );
}

const newSeed = () => `long-${Math.random().toString(36).slice(2, 7)}`;

export default function PlayPage() {
  const { species, symbiosis, decks } = useDataset();
  const [today] = useState(() => dailySeed(new Date()));
  const [seed, setSeed] = useState(() => readSeed(today));
  const changeSeed = (next: string) => {
    setSeed(next);
    saveSeed(today, next);
  };
  const [placeId, setPlaceId] = useState(readPlace);
  const place = decks.find(d => d.id === placeId) ?? decks[0];
  const [isLong, setIsLong] = useState(readIsLong);
  const changeMode = (next: boolean) => {
    setIsLong(next);
    saveIsLong(next);
  };
  const puzzle = useMemo(() => (place && !isLong ? puzzleIn(place, species, symbiosis, seed) : null), [place, species, symbiosis, seed, isLong]);
  const [longSeed, setLongSeed] = useState<string | null>(null);
  const longBoard = useMemo(() => {
    if (!place || !isLong) return null;
    return longGameIn(place, species, symbiosis, longSeed ?? readLong(place.id)?.seed ?? newSeed());
  }, [place, species, symbiosis, isLong, longSeed]);
  const startLong = () => {
    const seed = newSeed();
    saveLong(place.id, { seed, moves: [] });
    setLongSeed(seed);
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
    setLongSeed(null);
    savePlace(id);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-stone-800">Build a Patch</h1>
        <p className="text-sm text-stone-600 mt-1">
          Add species that depend on each other. The longer the food chain, the more points.
        </p>
        {place && <PlacePicker places={decks} place={place} onChange={changePlace} />}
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
              You have {TURNS} turns. In each one, spend your effort on as much as you like, then <strong>end the turn</strong>: the deer
              eat, invaders spread, and you gain new effort. What you don't spend is kept.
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
            <p className="font-medium text-stone-800">Numbers grow</p>
            <ul className="list-disc pl-5">
              <li>A new plant starts as {NEW_PLANTS}, an animal as {NEW_ANIMALS}. At the end of each turn they breed: the more there are, the more young.</li>
              <li>A plant has room for {ROOM}, or {ROOM_AWAY} if it belongs in another kind of land. An animal has food for one of its own per {FOOD_EACH} of what it eats, so give it several foods.</li>
              <li>
                Animals use up what they eat: one of what there is most of, for every {EATERS_PER_MEAL} of their own. They always leave a few. Taking nectar,
                seeds or fruit does no harm.
              </li>
              <li>
                <strong>A plant eater that nothing here hunts</strong> runs wild. It multiplies, strips {RUNAWAY_BITE} of a plant a turn from {RUNAWAY_AT} on, down
                to the last, and then starves. One animal that hunts it is enough. While it runs wild it doesn't count as thriving.
              </li>
              <li>A big stand survives deer and invasive plants for a while. A small one is gone at once.</li>
            </ul>
            <p className="font-medium text-stone-800">Look after the land</p>
            <ul className="list-disc pl-5">
              <li>
                <strong>Deer</strong> breed faster the more there are. From {HERD_EATS[0]} deer they eat {BITE} of a plant each turn, from {HERD_EATS[1]} from two plants,
                starting with those they like best. Reduce the herd by {CULL_SIZE} for {CULL_COST}, or tap a plant to fence it for {FENCE_COST}. A brush
                wall ({WALL_COST}) keeps them off everything for {WALL_TURNS} turns. A yearly hunt ({HUNT_COST}) is arranged once and takes deer every turn until {HUNT_KEEPS} are left.
              </li>
              <li>
                <strong>Invaders</strong> come twice. <strong>Invasive plants</strong> smother certain plants and spread each turn, and the longer you wait the more
                it takes to pull them out. A pulled plant is back after {REGROWS_AFTER} turns, unless you add a plant to take its place. With {HERD_EATS[0]} deer or more it
                takes two.
              </li>
              <li>
                <strong>Pests</strong> are insects that kill certain trees, and come instead of a plant on some days. They can't be pulled out. Each turn they
                spread, unless an animal here eats them: one holds them, {DRIVES_PEST_OUT} drive them out. Without their tree they never settle.
              </li>
              <li>
                <strong>A setback</strong> comes once, late in the game. You can stop a flood or a drought for {PROTECT_COST}. Against a flood you can
                instead plant a living bank: {LIVING_BANK} kinds of streamside trees or shrubs such as black willow or buttonbush. It costs no more than the plants, keeps the bonus, and stays.
                <ul className="mt-1 list-none space-y-1">
                  {Object.values(SETBACKS).map(({ id, icon, name, does }) => <li key={id}>{icon} <strong>{name}</strong>: {does}.</li>)}
                </ul>
              </li>
              <li><strong>Volunteers</strong> bring 1 more effort every turn. The first group costs {VOLUNTEER_COST}. You start with {STARTING_EFFORT} effort and gain {EFFORT_PER_TURN} a turn.</li>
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
              <li>A thriving animal, with {THRIVING_AT} or more: {THRIVING_BONUS} extra. Its number turns gold. That takes more than one food.</li>
              <li>If the setback strikes and no animal has to leave: {HELD_BONUS}. Not if you paid to stop it.</li>
              <li>The wish of the day, if it is true at the end: {WISH_BONUS}. It is always possible.</li>
              <li>Each step an invasive plant or a pest has spread: {COVER_POINTS} less, until it is gone.</li>
              <li>When a species goes, its points and its links go too.</li>
            </ul>
            <p>
              An animal that loses what it needs leaves, which can make others leave too, so give them more than one source.
              Select a species in your patch to see its links.
            </p>
            <p className="font-medium text-stone-800">The long game</p>
            <p>
              The same rules without an end. Something new invades every {LONG_INVADER_EVERY} turns, and a setback strikes every {LONG_SETBACK_EVERY}. Each wish
              that comes true brings {LONG_WISH_EFFORT} effort and a harder one. See how many you can grant. Species you lose can come back.
            </p>
            <p className="font-medium text-stone-800">What is real, and what is made up</p>
            <ul>
              {(Object.keys(LESSONS) as LessonId[]).map(id => <li key={id}><LearnMore lesson={id} labelled /></li>)}
            </ul>
          </div>
        </details>
      </div>
      {!(guided && guide) && (
        <div role="group" aria-label="Kind of game" className="grid grid-cols-2 gap-1 rounded-lg bg-stone-200 p-1 text-sm">
          {[false, true].map(long => (
            <button key={String(long)} onClick={() => changeMode(long)} aria-pressed={isLong === long} className={`rounded-md py-1.5 font-medium ${isLong === long ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-700'}`}>
              {long ? 'Long game' : "Today's patch"}
            </button>
          ))}
        </div>
      )}
      {guided && guide ? <Guide board={guide} onDone={endGuide} />
        : longBoard ? <Game key={longBoard.seed} board={longBoard} goal={null} shelf={longShelf(longBoard, place.id)} />
        : puzzle ? <Game key={puzzle.board.seed} board={puzzle.board} goal={puzzle.goal} shelf={shelfOfDay(puzzle.board, today)} /> : (
        <p className="py-8 text-center text-sm text-stone-500">
          The game needs more species. Turn on the 0-base pack in Settings.
        </p>
      )}
      {!(guided && guide) && isLong && (
        <details className="text-xs text-stone-600">
          <summary className="cursor-pointer">This game is kept until you start another</summary>
          <button onClick={startLong} className={`${ACTION_STYLE} mt-2 px-3 py-1.5`}>Give up this patch and start a new one</button>
        </details>
      )}
      {!(guided && guide) && !isLong && <p className="text-xs text-stone-500">
          {seed === today ? "Today's patch is the same for everyone. " : 'This is a practice patch. '}
          <button
            onClick={() => changeSeed(seed === today ? `practice-${Math.random().toString(36).slice(2, 7)}` : today)}
            className={`${ACTION_STYLE} px-3 py-1.5`}
          >
            {seed === today ? 'Practice on a random patch' : "Back to today's patch"}
          </button>
        </p>}
      <p className="text-xs text-stone-500">
        The links come from this app's data. The rest is simplified: numbers, speeds and prices are game rules.
      </p>
    </div>
  );
}
