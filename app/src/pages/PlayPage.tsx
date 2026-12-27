import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDataset } from '../hooks/useDataset';
import { LONG_RULES,
  BOX_COST, FENCE_COST, SEED_COST, canDo, chainSteps, dailySeed, isOver, nameOf, priceOf, totalOf,
} from '../lib/game';
import type { Board, GameState, Goal, Help, Move } from '../lib/game';
import { newSeed, readLong, readLongBest, readMode, restartLong, saveLong, saveMode, saveLongBest, isNewPlayer, readBest, readMoves, readPlace, readSeed, saveBest, saveGuideDone, saveMoves, savePlace, saveSeed, corridorOf, madeCorridors, openedStreams, readLearned, saveLearned } from '../lib/gameStorage';
import { longGameIn, puzzleIn, wildGameIn } from '../lib/decks';
import type { Mode } from '../lib/gameStorage';
import { connectedTo, helpFrom, patchesOf, pathsNow, withRiver } from '../lib/patches';
import { learnedIn } from '../lib/tree';
import type { Deck } from '../types';
import { getCommonName } from '../lib/labels';
import { guideBoard } from '../lib/guide';
import { ACTION_STYLE } from '../components/game/actionStyle';
import { AboutSheet } from '../components/game/AboutSheet';
import { debugLogOf, shortLogOf } from '../lib/debugLog';
import { CopyLog } from '../components/game/CopyLog';
import { ChapterGoals } from '../components/game/ChapterGoals';
import { ChapterEnd } from '../components/game/ChapterEnd';
import { Details } from '../components/game/Details';
import { Guide } from '../components/game/Guide';
import { Hand } from '../components/game/Hand';
import { NewGame } from '../components/game/NewGame';
import { Nearby } from '../components/game/Nearby';
import { Land } from '../components/game/Land';
import { Result } from '../components/game/Result';
import { ScoreBar } from '../components/game/ScoreBar';
import type { Gain } from '../components/game/ScoreBar';
import { MovePoints, ScoreTable, TurnList } from '../components/game/Points';
import { movesOf } from '../lib/points';
import { canRedo, canUndo, goTo, makeMove, movesTo, stateAt, timelineOf } from '../lib/timeline';
import type { Timeline } from '../lib/timeline';
import { ReplayBar } from '../components/game/ReplayBar';
import type { Speed } from '../components/game/ReplayBar';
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
  save: moves => saveLong(place, { seed: board.seed, moves, rules: board.rules, help: board.help }),
  best: () => readLongBest(place),
  saveBest: state => saveLongBest(place, state.long!.wishes),
});

/** A long game goes on for hundreds of moves, so its log only has the latest */
const LONG_LOG = 40;

/** What one move did, to show it off: the species that came, and what it was worth */
function effectOf(board: Board, before: GameState, move: Move, after: GameState, key: number): { fresh: string | null; gain: Gain } {
  const points = totalOf(board, after) - totalOf(board, before);
  const came = move.type === 'end' ? after.patch.filter(id => !before.patch.includes(id)) : [];
  const fresh = move.type === 'add' && after.patch.includes(move.id) ? move.id : came[0] ?? null;
  const step = fresh ? chainSteps(board, after.patch).get(fresh)! : 0;
  const label = after.wished || (after.long && after.long.wishes > before.long!.wishes) ? 'Your wish came true!'
    : after.held && !before.held ? 'Your patch held!'
    : came.length > 1 ? `${came.length} species came!`
    : came.length === 1 ? `${nameOf(board, came[0])} came!`
    : step >= 2 ? `Food chain of ${step + 1}!` : null;
  return { fresh, gain: { points, label: points > 0 || after.long ? label : null, key } };
}

/** Without a goal it is a long game, which has no stars and no end. */
function Game({ board, goal, shelf, place, mode, connected = [] }: { board: Board; goal: Goal | null; shelf: Shelf; place: string; mode: Mode; connected?: Deck[] }) {
  const [line, setLine] = useState<Timeline>(() => timelineOf(board, shelf.read()) ?? timelineOf(board, [])!);
  // While watching, the game is played back and can't be changed. `from` is where to return to
  const [watching, setWatching] = useState<{ from: number; playing: boolean } | null>(null);
  const [speed, setSpeed] = useState<Speed>(1);
  // Only what was just played animates, not a game restored after a refresh
  const [last, setLast] = useState<{ fresh: string | null; gain: Gain } | null>(null);
  const [undone, setUndone] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const [best, setBest] = useState(shelf.best);
  const state = stateAt(line);
  const moves = useMemo(() => movesTo(line), [line]);
  const records = useMemo(() => movesOf(board, moves, board.isLong ? LONG_LOG : Infinity, line.states), [board, moves, line.states]);
  const code = { place, mode, seed: board.seed, rules: board.rules, help: board.help, moves };
  const details = () => debugLogOf(board, state, code);
  const short = () => shortLogOf(board, state, code);
  const latest = moves.length > 0 && !undone ? records[records.length - 1] : null;
  // The score line the player tapped, to see it alone in the patch. A new move starts over
  const [picked, setPicked] = useState<number | null>(null);
  const shownLines = latest ? latest.lines.filter((l, i) => (picked === null ? (l.points ?? 0) > 0 : i === picked)) : [];
  const litMarks = shownLines.flatMap(l => (l.marks ? [l.marks] : []));
  const earned = new Map<string, number>();
  for (const { marks, points } of shownLines) {
    if (marks?.on && points) earned.set(marks.on, (earned.get(marks.on) ?? 0) + points);
  }
  const { preferences } = useUserPreferences();
  const [chosenView, setView] = useState<PatchView>('crowd');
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

  // What was learned here stays learned for the whole map. Not while watching, as that is the past
  useEffect(() => {
    if (!watching) saveLearned(learnedIn(board, state));
  }, [board, state, watching]);

  // Once play starts, give the space above the score to the web
  const started = last !== null;
  useEffect(() => {
    if (!started) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    top.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  }, [started]);

  // After a loss, show what caused it, wherever the page was scrolled to
  const lostNow = last !== null && !undone && !over && !watching && (latest?.chains.length ?? 0) > 0 ? moves.length : 0;
  useEffect(() => {
    if (lostNow > 0) top.current?.scrollIntoView();
  }, [lostNow]);

  /** Shows another place in the game. A step forward animates, whether it is played or watched */
  const show = (next: Timeline) => {
    const isStep = next.at === line.at + 1;
    setLine(next);
    setLast(isStep ? effectOf(board, state, next.moves[line.at], stateAt(next), next.at) : { fresh: null, gain: { points: 0, label: null, key: -1 } });
    setSelected(null);
    setPicked(null);
    setUndone(next.at < line.at && !watching);
  };

  const move = (m: Move) => {
    const next = makeMove(board, line, m);
    if (!next || watching) return;
    show(next);
    shelf.save(movesTo(next));
    setBest(shelf.saveBest(stateAt(next)));
  };

  /** Undo, redo, and playing on from a turn seen in the replay */
  const settle = (at: number) => {
    const next = goTo(line, at);
    show(next);
    shelf.save(movesTo(next));
  };

  const watch = () => {
    setWatching({ from: line.at, playing: true });
    setSelected(null);
    setPicked(null);
    setLine(goTo(line, 0));
    setLast({ fresh: null, gain: { points: 0, label: null, key: -1 } });
    top.current?.scrollIntoView();
  };

  const restart = () => {
    setLine(timelineOf(board, [])!);
    setLast(null);
    setSelected(null);
    setPicked(null);
    shelf.save([]);
  };

  return (
    <div ref={top} className={`scroll-mt-[49px] space-y-3 ${started ? 'min-h-[calc(100dvh-49px)]' : ''}`}>
      <ScoreBar board={board} state={state} goal={goal} total={total} best={best} gain={last?.gain ?? null} />
      {over && state.long && !watching && <ChapterEnd board={board} state={state} justFinished={last !== null} onGoOn={() => move({ type: 'goOn' })} connected={connected.map(d => d.name)} />}
      {preferences.betaViews && (
        <ViewTabs view={view} onChange={next => {
          setView(next);
          web.current?.scrollIntoView();
        }} />
      )}
      {(latest || undone) && (
        <section aria-label="Last move" aria-live="polite" className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800">
          {latest
            ? <MovePoints record={latest} showTurn picked={picked} onPick={pick} />
            : <p>Move taken back.</p>}
        </section>
      )}
      {!watching && line.moves.length > 0 && (
        <div role="group" aria-label="Moves" className="grid grid-cols-3 gap-2 text-sm">
          <button onClick={() => settle(line.at - 1)} disabled={!canUndo(line)} className={`${ACTION_STYLE} py-1.5`}>↶ Undo</button>
          <button onClick={() => settle(line.at + 1)} disabled={!canRedo(line)} className={`${ACTION_STYLE} py-1.5`}>↷ Redo</button>
          <button onClick={watch} disabled={!canUndo(line)} className={`${ACTION_STYLE} py-1.5`}>▶ Watch replay</button>
        </div>
      )}
      {!over && <ChapterGoals board={board} state={state} />}
      <WishLine board={board} state={state} onRead={setReading} onSwap={over || watching ? undefined : () => move({ type: 'wish' })} />
      <Nearby board={board} state={state} onRead={setReading} />
      {!over && <fieldset disabled={!!watching} className="min-w-0"><Land board={board} state={state} onMove={move} isConnected={connected.length > 0} world={{ opened: openedStreams(), joined: connected.filter(d => madeCorridors().includes(corridorOf(place, d.id))).map(d => d.id), learned: readLearned() }} /></fieldset>}
      <div ref={web} className="scroll-mt-28">
        {view === 'web'
          ? <WebView board={board} state={state} fresh={last?.fresh ?? null} selected={shown} onSelect={setSelected} lit={litMarks} points={earned} />
          : <BetaView view={view} board={board} state={state} moves={moves} selected={shown} onSelect={setSelected} />}
      </div>

      {shown ? (
        <div aria-live="polite" className="rounded-lg bg-stone-100 p-3 text-sm text-stone-800">
          <p className="mb-1 flex items-baseline justify-between gap-3">
            <span className="font-medium text-stone-900">{nameOf(board, shown)}</span>
            <button onClick={() => setReading(shown)} aria-haspopup="dialog" className="shrink-0 text-emerald-700 underline">Read more</button>
          </p>
          <Details board={board} state={state} id={shown} />
          {priceOf(board, state, { type: 'fence', id: shown }) !== null && !over && !watching && (
            <button
              onClick={() => move({ type: 'fence', id: shown })}
              disabled={!canDo(board, state, { type: 'fence', id: shown })}
              className={`${ACTION_STYLE} mt-2 px-3 py-2`}
            >
              Fence it · {FENCE_COST}
            </button>
          )}
          {priceOf(board, state, { type: 'box', id: shown }) !== null && !over && !watching && (
            <button
              onClick={() => move({ type: 'box', id: shown })}
              disabled={!canDo(board, state, { type: 'box', id: shown })}
              className={`${ACTION_STYLE} mt-2 px-3 py-2`}
            >
              Put up nest boxes · {BOX_COST}
            </button>
          )}
          {priceOf(board, state, { type: 'seed', id: shown }) !== null && connected.some(d => d.species.includes(shown)) && !over && !watching && (
            <button
              onClick={() => move({ type: 'seed', id: shown })}
              disabled={!canDo(board, state, { type: 'seed', id: shown })}
              className={`${ACTION_STYLE} mt-2 px-3 py-2`}
            >
              Collect seed for {connected.filter(d => d.species.includes(shown)).map(d => d.name).join(' or ')} · {SEED_COST}
            </button>
          )}
        </div>
      ) : <p className="text-sm text-stone-600">Tap a species to see its links{!over && !watching && ', or to fence a plant'}.</p>}

      {/* A finished daily game has its log in the result. A long game has nowhere else to find it */}
      {!(over && goal) && !watching && records.length > 0 && (
        <details className="text-sm text-stone-700">
          <summary className="cursor-pointer font-medium text-emerald-700">Game log: {board.isLong ? 'the latest turns' : 'every turn'}, and where your {total} point{total === 1 ? '' : 's'} come from</summary>
          <div className="mt-2 space-y-4 rounded-lg border border-stone-200 bg-white p-3">
            <ScoreTable board={board} state={state} />
            <CopyLog board={board} moves={records} details={details} short={short} />
            <TurnList moves={records} />
          </div>
        </details>
      )}

      {watching
        ? (
          <ReplayBar
            line={line}
            playing={watching.playing}
            speed={speed}
            onPlaying={playing => setWatching({ ...watching, playing })}
            onSpeed={setSpeed}
            onGo={at => show(goTo(line, at))}
            onPlayFrom={() => { setWatching(null); settle(line.at); }}
            onClose={() => { setWatching(null); show(goTo(line, watching.from)); }}
          />
        )
        : over && goal
        ? <Result board={board} state={state} goal={goal} moves={records} details={details} short={short} best={best} justFinished={last !== null} onAgain={restart} />
        : !over && (
          <Hand
            board={board}
            state={state}
            onRead={setReading}
            onAdd={id => move({ type: 'add', id })}
            onSwap={() => move({ type: 'swap' })}
            onEnd={() => move({ type: 'end' })}
            planAhead
          />
        )}

      {reading && (
        <AboutSheet
          key={reading}
          board={board}
          state={state}
          id={reading}
          over={over || !!watching}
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

export default function PlayPage() {
  const { species, symbiosis, decks, paths, speciesById } = useDataset();
  const [today] = useState(() => dailySeed(new Date()));
  const [seed, setSeed] = useState(() => readSeed(today));
  const changeSeed = (next: string) => {
    setSeed(next);
    saveSeed(today, next);
  };
  const [placeId, setPlaceId] = useState(readPlace);
  const place = decks.find(d => d.id === placeId) ?? decks[0];
  const [mode, setMode] = useState(readMode);
  const isLong = mode !== 'day';
  const changeMode = (next: Mode) => {
    setMode(next);
    setLongSeed(null);
    saveMode(next);
  };
  const puzzle = useMemo(() => (place && !isLong ? puzzleIn(place, species, symbiosis, seed) : null), [place, species, symbiosis, seed, isLong]);
  const [longSeed, setLongSeed] = useState<string | null>(null);
  // Each endless mode keeps its own game in each place
  const shelfId = place && (mode === 'wild' ? `${place.id}/wild` : place.id);
  const longBoard = useMemo(() => {
    if (!place || !isLong) return null;
    const saved = readLong(shelfId);
    if (!saved || (longSeed && longSeed !== saved.seed)) {
      const [seed, help] = [longSeed ?? newSeed(), withRiver(undefined, place.id, paths, openedStreams())];
      return mode === 'wild' ? wildGameIn(place, species, symbiosis, seed, LONG_RULES, help) : longGameIn(place, species, symbiosis, seed, LONG_RULES, LONG_RULES, help);
    }
    const rules = saved.rules ?? 1;
    return mode === 'wild' ? wildGameIn(place, species, symbiosis, saved.seed, rules, saved.help) : longGameIn(place, species, symbiosis, saved.seed, rules, rules, saved.help);
  }, [place, shelfId, species, symbiosis, paths, mode, isLong, longSeed]);
  const connected = useMemo(() => (place && mode !== 'day' ? connectedTo(place.id, pathsNow(paths, openedStreams(), madeCorridors()), decks) : []), [place, paths, decks, mode]);
  /** What the player's other patches could give a new game here. Their games are played back for it, so only when asked */
  const offers = () => connected.flatMap(({ deck, by }) => {
    // The patch that was played in the same way comes first. Only one of the two is offered
    const patches = patchesOf(deck, { species, symbiosis }, readLong, mode === 'wild');
    return patches.map(patch => helpFrom(patch, place, by, mode === 'wild')).find(help => help !== null) ?? [];
  });
  const startLong = (help?: Help, start?: string) => {
    const seed = newSeed(start);
    saveLong(shelfId, { seed, moves: [], rules: LONG_RULES, help: withRiver(help, place.id, paths, openedStreams()) });
    setLongSeed(seed);
  };
  // Counts restarts, as the game begins again on the same board
  const [run, setRun] = useState(0);
  const restart = () => {
    restartLong(shelfId);
    setRun(n => n + 1);
  };
  const guide = useMemo(() => guideBoard(species, symbiosis), [species, symbiosis]);
  const [params, setParams] = useSearchParams();
  const [isNew, setIsNew] = useState(isNewPlayer);
  const guided = isNew || params.has('guide');
  const endGuide = () => {
    saveGuideDone();
    setIsNew(false);
    setParams({}, { replace: true });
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
        <p className="mt-1 text-sm">{decks.length > 1 && <><Link to="/play/map" className="inline-block py-1 font-medium text-emerald-700 underline">Map of places</Link> <span aria-hidden="true">·</span> </>}<Link to="/play/how" className="inline-block py-1 font-medium text-emerald-700 underline">How to play</Link> <span aria-hidden="true">·</span> <Link to="/settings" className="inline-block py-1 font-medium text-emerald-700 underline">Try new features</Link></p>
      </div>
      {!(guided && guide) && (
        <div role="group" aria-label="Kind of game" className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-stone-200 p-1 text-sm">
          {([['day', "Today's patch"], ['long', 'Long game'], ['wild', 'Let them come']] as [Mode, string][]).map(([id, name]) => (
            <button key={id} onClick={() => changeMode(id)} aria-pressed={mode === id} className={`rounded-md px-1 py-1.5 font-medium ${mode === id ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-700'}`}>
              {name}
            </button>
          ))}
        </div>
      )}
      {!(guided && guide) && longBoard && <NewGame key={shelfId} onStart={startLong} onRestart={restart} starts={place.starts} offers={offers} brought={place && withRiver(undefined, place.id, paths, openedStreams())?.brought} nameOf={id => getCommonName(speciesById.get(id)?.common_name) ?? id} />}
      {guided && guide ? <Guide board={guide} onDone={endGuide} />
        : longBoard ? <Game key={`${mode}/${longBoard.seed}/${run}`} board={longBoard} goal={null} shelf={longShelf(longBoard, shelfId)} place={place.id} mode={mode} connected={connected.map(c => c.deck)} />
        : puzzle ? <Game key={puzzle.board.seed} board={puzzle.board} goal={puzzle.goal} shelf={shelfOfDay(puzzle.board, today)} place={place.id} mode={mode} /> : (
        <p className="py-8 text-center text-sm text-stone-500">
          The game needs more species. Turn on the 0-base pack in Settings.
        </p>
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
