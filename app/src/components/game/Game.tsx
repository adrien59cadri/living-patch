import { takenHelp } from '../../lib/givers';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { isOver, nameOf } from '../../lib/ground';
import { BOX_COST, FENCE_COST, SEED_COST } from '../../lib/numbers';
import { canDo, priceOf } from '../../lib/prices';
import { chainSteps, totalOf } from '../../lib/score';
import type { Board, GameState, Goal, Move } from '../../lib/board';
import { Link } from 'react-router-dom';
import type { Mode } from '../../lib/gameStorage';
import { waitFrom } from '../../lib/campaign';
import { learnedIn } from '../../lib/tree';
import type { LearnId } from '../../lib/tree';
import { ALL_FIRSTS } from '../../lib/recordStore';
import type { FirstId } from '../../lib/recordStore';
import type { Deck } from '../../types';
import { ACTION_STYLE } from './actionStyle';
import { AboutSheet } from './AboutSheet';
import { Special } from './Special';
import { featuresOfBoard } from '../../lib/features';
import { debugLogOf, shortLogOf } from '../../lib/debugLog';
import { CopyLog } from './CopyLog';
import { ChapterGoals } from './ChapterGoals';
import { ChapterEnd } from './ChapterEnd';
import { Details } from './Details';
import { Growing } from './Growing';
import { Hand } from './Hand';
import { HelpNote } from './HelpNote';
import { Nearby } from './Nearby';
import { Settling } from './Settling';
import { Valley } from './Valley';
import { outlook } from '../../lib/waterView';
import { WaterBox } from './WaterBox';
import { Land } from './Land';
import type { World } from './Land';
import { Result } from './Result';
import { ScoreBar } from './ScoreBar';
import type { Gain } from './ScoreBar';
import { MovePoints, ScoreTable, TurnList } from './Points';
import { movesOf } from '../../lib/points';
import { canRedo, canUndo, goTo, makeMove, movesTo, stateAt, timelineOf } from '../../lib/timeline';
import type { Timeline } from '../../lib/timeline';
import { ReplayBar } from './ReplayBar';
import type { Speed } from './ReplayBar';
import { WishLine } from './WishLine';
import { OtherView, ViewTabs } from './Views';
import type { PatchView } from './Views';
import { WebView } from './WebView';

/** Where a game is kept, and what counts as its best */
export interface Shelf { read: () => Move[]; save: (moves: Move[]) => void; best: () => number; saveBest: (state: GameState) => number; /** Keeps what this game did for the first time, and says what is new */ earn?: (state: GameState) => FirstId[] }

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

/** What a campaign changes in a long game */
interface MissionProps {
  /** The moves the mission began with, which can't be undone */
  from: number;
  /** The mission is over, though the game could go on */
  isDone: (state: GameState) => boolean;
  /** Shown in place of the end of the chapter */
  end: (state: GameState) => ReactNode;
}

interface Props { replay?: Timeline; initialLine?: Timeline; region?: string; board: Board; goal: Goal | null; shelf: Shelf; place: string; mode: Mode; connected?: Deck[]; mission?: MissionProps; world?: () => World; saveLearned?: (region: string, learned: LearnId[]) => void; /** What this patch opens on the map */ opens?: (state: GameState) => ReactNode; /** Where the map is, and what this patch could give next door */ mapOf?: (state: GameState) => ComponentProps<typeof ChapterEnd>['map'] }

function useLearned(board: Board, state: GameState, watching: { from: number; playing: boolean } | null, region: string | undefined, mode: Mode, replay: Timeline | undefined, saveLearned: Props['saveLearned']) {
  // What was learned here stays learned for the whole map. Not while watching, as that is the past
  useEffect(() => {
    if (!replay && !watching && region && mode === 'wild' && saveLearned) saveLearned(region, learnedIn(board, state));
  }, [board, state, watching, region, mode, replay, saveLearned]);
}

function useGame({ replay, initialLine, region, board, shelf, place, mode, saveLearned }: Props) {
  const [line, setLine] = useState<Timeline>(() => {
    const restored = replay ?? initialLine ?? timelineOf(board, shelf.read());
    if (!restored) throw new Error('Cannot open a game whose saved moves do not replay.');
    return restored;
  });
  // While watching, the game is played back and can't be changed. `from` is where to return to
  const [watching, setWatching] = useState<{ from: number; playing: boolean } | null>(replay ? { from: replay.at, playing: false } : null);
  const [speed, setSpeed] = useState<Speed>(1);
  // Only what was just played animates, not a game restored after a refresh
  const [last, setLast] = useState<{ fresh: string | null; gain: Gain } | null>(null);
  const [undone, setUndone] = useState(false);
  const [firsts, setFirsts] = useState<FirstId[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const [best, setBest] = useState(shelf.best);
  const state = stateAt(line);
  const moves = useMemo(() => movesTo(line), [line]);
  const records = useMemo(() => movesOf(board, moves, board.isLong ? LONG_LOG : Infinity, line.states), [board, moves, line.states]);
  const code = { place, mode, seed: board.seed, rules: board.rules, help: board.help, campaignId: board.campaignId, campaignKnownAtStart: board.campaignKnownAtStart, moves };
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
  const [view, setView] = useState<PatchView>('web');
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
  const reveal = useRef<(() => void) | null>(null);
  const water = useMemo(() => state.store ? { forecast: outlook(board, state), reveal } : undefined, [board, state]);
  const total = totalOf(board, state);
  const shown = selected && state.patch.includes(selected) ? selected : null;

  useLearned(board, state, watching, region, mode, replay, saveLearned);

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
  const show = (next: Timeline, isStep = next.at === line.at + 1) => {
    setLine(next);
    setLast(isStep ? effectOf(board, next.states[next.at - 1], next.moves[next.at - 1], stateAt(next), next.at) : { fresh: null, gain: { points: 0, label: null, key: -1 } });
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
    setFirsts(shelf.earn?.(stateAt(next)) ?? []);
  };

  /** Several turns at once, up to the one in which something happened. Only that one is shown */
  const wait = () => {
    const next = waitFrom(board, line);
    show(next, true);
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

  return {
    line, moves, records, details, short, latest, picked, pick, litMarks, earned, view, setView, web, top, over,
    water, total, shown, watching, setWatching, speed, setSpeed, last, firsts, setSelected, reading, setReading,
    started, move, wait, settle, watch, restart, show, best, undone, state,
  };
}

function MoveControls({ line, latest, undone, picked, pick, watching, settle, watch, from }: Pick<ReturnType<typeof useGame>, 'line' | 'latest' | 'undone' | 'picked' | 'pick' | 'watching' | 'settle' | 'watch'> & { from: number }) {
  return (
    <>
      {(latest || undone) && (
        <section aria-label="Last move" aria-live="polite" className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800">
          {latest
            ? <MovePoints record={latest} showTurn picked={picked} onPick={pick} />
            : <p>Move taken back.</p>}
        </section>
      )}
      {!watching && line.moves.length > 0 && (
        <div role="group" aria-label="Moves" className="grid grid-cols-3 gap-2 text-sm">
          <button onClick={() => settle(line.at - 1)} disabled={!canUndo(line) || line.at <= from} className={`${ACTION_STYLE} py-1.5`}>↶ Undo</button>
          <button onClick={() => settle(line.at + 1)} disabled={!canRedo(line)} className={`${ACTION_STYLE} py-1.5`}>↷ Redo</button>
          <button onClick={watch} disabled={!canUndo(line)} className={`${ACTION_STYLE} py-1.5`}>▶ Watch replay</button>
        </div>
      )}
    </>
  );
}

/** Without a goal it is a long game, which has no stars and no end. */
export function Game(props: Props) {
  const { replay, board, goal, connected = [], mission, opens, mapOf, world } = props;
  const {
    line, moves, records, details, short, latest, picked, pick, litMarks, earned, view, setView, web, top, over,
    water, total, shown, watching, setWatching, speed, setSpeed, last, firsts, setSelected, reading, setReading,
    started, move, wait, settle, watch, restart, show, best, undone, state,
  } = useGame(props);
  const isFresh = line.moves.length === 0;
  const taken = takenHelp(board);
  const special = board.isLong && <Special title="Special here" features={featuresOfBoard(board)} />;

  return (
    <div ref={top} className={`scroll-mt-[49px] space-y-3 ${started ? 'min-h-[calc(100dvh-49px)]' : ''}`}>
      {isFresh && special}
      {isFresh && taken && <HelpNote help={taken} nameOf={id => nameOf(board, id)} title="Your patches next door help" most={4} />}
      <ScoreBar water={water} board={board} state={state} goal={goal} total={total} best={best} gain={last?.gain ?? null} />
      {!over && board.campaignTools && <ChapterGoals board={board} state={state} />}
      {over && mission?.isDone(state) && !watching && mission.end(state)}
      {over && state.long && !mission?.isDone(state) && !watching && <ChapterEnd board={board} state={state} justFinished={last !== null} onGoOn={() => move({ type: 'goOn' })} connected={connected.map(d => d.name)} map={mapOf?.(state)} />}
      {firsts.length > 0 && (
        <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-stone-800">
          🏆 {ALL_FIRSTS.filter(f => firsts.includes(f.id)).map(f => <span key={f.id}><strong>{f.icon} {f.name}.</strong> </span>)}A first for you. <Link to="/play/records" className="text-emerald-700 underline">See all</Link>
        </p>
      )}
      <ViewTabs view={view} onChange={next => {
        setView(next);
        web.current?.scrollIntoView();
      }} />
      <MoveControls line={line} latest={latest} undone={undone} picked={picked} pick={pick} watching={watching} settle={settle} watch={watch} from={mission?.from ?? 0} />
      {!over && !board.campaignTools && <ChapterGoals board={board} state={state} />}
      {opens?.(state)}
      <WishLine board={board} state={state} onRead={setReading} onSwap={over || watching ? undefined : () => move({ type: 'wish' })} />
      <Growing board={board} state={state} onRead={setReading} />
      <Nearby board={board} state={state} onRead={setReading} />
      <Settling board={board} state={state} before={latest && line.moves[line.at - 1]?.type === 'end' ? line.states[line.at - 1] : undefined} onRead={setReading} />
      {!over && <fieldset disabled={!!watching} className="min-w-0"><Valley board={board} state={state} onMove={move} /><Land water={water} board={board} state={state} onMove={move} isConnected={connected.length > 0} world={world?.()} /></fieldset>}
      {over && water && <WaterBox board={board} state={state} water={water} onMove={move} />}
      <div ref={web} className="scroll-mt-28">
        {view === 'web'
          ? <WebView board={board} state={state} fresh={last?.fresh ?? null} selected={shown} onSelect={setSelected} lit={litMarks} points={earned} />
          : <OtherView onRead={setReading} view={view} board={board} state={state} moves={moves} selected={shown} onSelect={setSelected} />}
      </div>

      <SelectedDetails board={board} state={state} shown={shown} connected={connected} over={over} watching={!!watching} onRead={setReading} onMove={move} />

      {!isFresh && special}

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
            sandbox={!!replay}
            line={line}
            playing={watching.playing}
            speed={speed}
            onPlaying={playing => setWatching({ ...watching, playing })}
            onSpeed={setSpeed}
            onGo={at => show(goTo(line, at))}
            onPlayFrom={line.at < (mission?.from ?? 0) ? undefined : () => { setWatching(null); settle(line.at); }}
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
            onWait={mission && !board.firstStoryCreek ? wait : undefined}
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

      <Lost board={board} state={state} />
    </div>
  );
}

function Lost({ board, state }: { board: Board; state: GameState }) {
  if (state.lost.length === 0) return null;
  return (
    <section>
      <h2 className="text-sm font-semibold text-stone-800">{board.isLong ? `Lost lately, ${state.lost.length} in all` : 'Lost'}</h2>
      <ul className="text-sm text-stone-600">
        {(board.isLong ? state.lost.slice(-6).reverse() : state.lost).map((l, i) => <li key={i}>{nameOf(board, l.id)} {l.reason}</li>)}
      </ul>
    </section>
  );
}

function SelectedDetails({ board, state, shown, connected, over, watching, onRead, onMove }: {
  board: Board; state: GameState; shown: string | null; connected: Deck[]; over: boolean; watching: boolean;
  onRead: (id: string) => void; onMove: (move: Move) => void;
}) {
  if (!shown) return <p className="text-sm text-stone-600">Tap a species to see its links{!over && !watching && (!board.campaignTools || board.campaignTools.available.some(tool => tool === 'fence')) && ', or to fence a plant'}.</p>;
  return (
    <div aria-live="polite" className="rounded-lg bg-stone-100 p-3 text-sm text-stone-800">
      <p className="mb-1 flex items-baseline justify-between gap-3">
        <span className="font-medium text-stone-900">{nameOf(board, shown)}</span>
        <button onClick={() => onRead(shown)} aria-haspopup="dialog" className="shrink-0 text-emerald-700 underline">Read more</button>
      </p>
      <Details board={board} state={state} id={shown} />
      {priceOf(board, state, { type: 'fence', id: shown }) !== null && !over && !watching && (
        <button
          onClick={() => onMove({ type: 'fence', id: shown })}
          disabled={!canDo(board, state, { type: 'fence', id: shown })}
          className={`${ACTION_STYLE} mt-2 px-3 py-2`}
        >
          Fence it · {FENCE_COST}
        </button>
      )}
      {priceOf(board, state, { type: 'box', id: shown }) !== null && !over && !watching && (
        <button
          onClick={() => onMove({ type: 'box', id: shown })}
          disabled={!canDo(board, state, { type: 'box', id: shown })}
          className={`${ACTION_STYLE} mt-2 px-3 py-2`}
        >
          Put up nest boxes · {BOX_COST}
        </button>
      )}
      {priceOf(board, state, { type: 'seed', id: shown }) !== null && connected.some(d => d.species.includes(shown)) && !over && !watching && (
        <button
          onClick={() => onMove({ type: 'seed', id: shown })}
          disabled={!canDo(board, state, { type: 'seed', id: shown })}
          className={`${ACTION_STYLE} mt-2 px-3 py-2`}
        >
          Collect seed for {connected.filter(d => d.species.includes(shown)).map(d => d.name).join(' or ')} · {SEED_COST}
        </button>
      )}
    </div>
  );
}
