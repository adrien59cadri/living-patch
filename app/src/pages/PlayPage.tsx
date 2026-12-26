import { useEffect, useMemo, useRef, useState } from 'react';
import { useDataset } from '../hooks/useDataset';
import { AWAY_COST, COST_PER_STEP, EFFORT_PER_TURN, STARTING_EFFORT,
  HELD_BONUS, INVADER_ARRIVES, PROTECT_COST, SETBACK_STRIKES, STEP_POINTS, THREATENED_BONUS, TURNS,
  chainSteps, dailySeed, isOver, nameOf,
  canProtect, isExposed, plantsAtRisk, play, replay, scoreOf, startGame,
} from '../lib/game';
import type { Board, GameState, Move, Puzzle } from '../lib/game';
import { isNewPlayer, readBest, readMoves, readPlace, readSeed, saveBest, saveGuideDone, saveMoves, savePlace, saveSeed } from '../lib/gameStorage';
import { placesFor, puzzleIn } from '../lib/places';
import type { Place } from '../lib/places';
import { guideBoard } from '../lib/guide';
import { SETBACKS } from '../lib/setbacks';
import { AboutSheet } from '../components/game/AboutSheet';
import { Details } from '../components/game/Details';
import { Guide } from '../components/game/Guide';
import { Hand } from '../components/game/Hand';
import { Result } from '../components/game/Result';
import { ScoreBar } from '../components/game/ScoreBar';
import type { Gain } from '../components/game/ScoreBar';
import { ScoreTable, TurnList, TurnPoints } from '../components/game/Points';
import { turnsOf } from '../lib/points';
import { WebView } from '../components/game/WebView';

const names = (board: Board, ids: string[]) => ids.map(id => nameOf(board, id)).join(', ');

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

/** What is coming, or what is here and doing harm. */
function Threat({ board, state, risk, onProtect }: { board: Board; state: GameState; risk: string[]; onProtect: () => void }) {
  const { invader, setback } = board;
  const inTurns = (turn: number) => (turn - state.turn === 1 ? 'after this turn' : `in ${turn - state.turn} turns`);
  const waiting = invader && state.turn < board.invaderArrives;
  return (
    <div className="space-y-2 text-sm text-stone-700">
      {state.invaderPresent && invader && (
        <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-red-900">
          🥀 <strong>{nameOf(board, invader.species.id)}</strong> smothers {names(board, invader.targets)} at the end of every
          turn. Pull it out, or let them go.
        </p>
      )}
      {waiting && (
        <p>
          🌿 <strong>{nameOf(board, invader.species.id)}</strong> invades {inTurns(board.invaderArrives)}. It smothers {names(board, invader.targets)}.
        </p>
      )}
      {state.turn < board.setbackStrikes && (state.isProtected ? <p>{setback.icon} {setback.protect?.done}</p> : (
        <div>
          <p>
            {setback.icon} <strong>{setback.name}</strong> {inTurns(board.setbackStrikes)}: {setback.does}
            {risk.length > 0 && <>. Now at risk: <strong>{names(board, risk)}</strong></>}.
            {!setback.hits && risk.length > 0 && ' Give them something else too.'}
          </p>
          {setback.protect && !waiting && (
            <button
              onClick={onProtect}
              disabled={!canProtect(board, state)}
              className="mt-1.5 rounded-lg border border-stone-400 bg-white px-3 py-1.5 font-medium text-stone-800 hover:bg-stone-50 disabled:border-stone-200 disabled:bg-stone-100 disabled:text-stone-600"
            >
              {setback.protect.label} · {PROTECT_COST} effort
            </button>
          )}
        </div>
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
  // Only what was just played animates, not a game restored after a refresh
  const [last, setLast] = useState<{ fresh: string | null; gain: Gain } | null>(null);
  const [undone, setUndone] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const [best, setBest] = useState(() => readBest(board.seed));
  const { state } = game;
  const turns = useMemo(() => turnsOf(board, game.moves), [board, game.moves]);
  const latest = game.moves.length > 0 && !undone ? turns[turns.length - 1] : null;
  const top = useRef<HTMLDivElement>(null);
  const over = isOver(state);
  const { total } = scoreOf(board, state.patch, state.held);
  const risk = isExposed(board, state) ? plantsAtRisk(board, state.patch) : [];
  const shown = selected && state.patch.includes(selected) ? selected : null;

  // Once play starts, give the space above the score to the web
  const started = last !== null;
  useEffect(() => {
    if (!started) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    top.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  }, [started]);

  const move = (m: Move) => {
    const next = play(board, state, m);
    if (next === state) return;
    const moves = [...game.moves, m];
    const after = scoreOf(board, next.patch, next.held).total;
    const fresh = m.type === 'add' && next.patch.includes(m.id) ? m.id : null;
    const step = fresh ? chainSteps(board, next.patch).get(fresh)! : 0;
    const label = next.held && !state.held ? 'Your patch held!' : step >= 2 ? `Food chain of ${step + 1}!` : null;
    setGame({ state: next, moves });
    setLast({ fresh, gain: { points: after - total, label: after > total ? label : null, key: next.turn } });
    setSelected(null);
    setUndone(false);
    saveMoves(day, board.seed, moves);
    if (isOver(next)) setBest(saveBest(board.seed, after));
  };

  // One turn back, for a slip or a second thought. Not further, or the cards to come would be no secret
  const undo = () => {
    const moves = game.moves.slice(0, -1);
    const state = replay(board, moves);
    if (!state) return;
    setGame({ state, moves });
    setLast({ fresh: null, gain: { points: 0, label: null, key: -1 } });
    setSelected(null);
    setUndone(true);
    saveMoves(day, board.seed, moves);
  };

  const restart = () => {
    setGame({ state: startGame(board), moves: [] });
    setLast(null);
    setSelected(null);
    saveMoves(day, board.seed, []);
  };

  return (
    <div ref={top} className={`scroll-mt-[49px] space-y-3 ${started ? 'min-h-[calc(100dvh-49px)]' : ''}`}>
      <ScoreBar board={board} state={state} goal={goal} total={total} best={best} gain={last?.gain ?? null} />
      {(latest || undone) && (
        <section aria-label="Last turn" aria-live="polite" className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800">
          {latest ? <TurnPoints record={latest} /> : <p>Turn taken back.</p>}
          {last && !undone && !over && <button onClick={undo} className="mt-1 py-1 text-emerald-700 underline">Undo turn</button>}
        </section>
      )}
      {!over && <Threat board={board} state={state} risk={risk} onProtect={() => move({ type: 'protect' })} />}
      <WebView board={board} state={state} risk={risk} fresh={last?.fresh ?? null} selected={shown} onSelect={setSelected} />

      {shown ? (
        <div aria-live="polite" className="rounded-lg bg-stone-100 p-3 text-sm text-stone-800">
          <p className="mb-1 flex items-baseline justify-between gap-3">
            <span className="font-medium text-stone-900">{nameOf(board, shown)}</span>
            <button onClick={() => setReading(shown)} aria-haspopup="dialog" className="shrink-0 text-emerald-700 underline">Read more</button>
          </p>
          <Details board={board} state={state} id={shown} />
        </div>
      ) : <p className="text-sm text-stone-600">Tap a species to see its links.</p>}

      {!over && turns.length > 0 && (
        <details className="text-sm text-stone-700">
          <summary className="cursor-pointer font-medium text-emerald-700">Where your {total} point{total === 1 ? '' : 's'} come from</summary>
          <div className="mt-2 space-y-4 rounded-lg border border-stone-200 bg-white p-3">
            <ScoreTable board={board} state={state} />
            <TurnList turns={turns} />
          </div>
        </details>
      )}

      {over
        ? <Result board={board} state={state} goal={goal} turns={turns} best={best} justFinished={last !== null} onAgain={restart} />
        : (
          <Hand
            board={board}
            state={state}
            onRead={setReading}
            onAdd={id => move({ type: 'add', id })}
            others={{
              onSwap: () => move({ type: 'swap' }),
              onWait: () => move({ type: 'wait' }),
              onPull: () => move({ type: 'pull' }),
            }}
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
  const changeSeed = (next: string) => {
    setSeed(next);
    saveSeed(today, next);
  };
  const places = useMemo(() => placesFor(species), [species]);
  const [placeId, setPlaceId] = useState(readPlace);
  const place = places.find(p => p.id === placeId) ?? places[0];
  const puzzle = useMemo(() => (place ? puzzleIn(place, species, symbiosis, seed) : null), [place, species, symbiosis, seed]);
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
        <details ref={rules} className="mt-2 text-sm text-stone-600">
          <summary className="cursor-pointer font-medium text-emerald-700">How to play</summary>
          <div className="mt-2 space-y-2 rounded-lg border border-stone-200 bg-white p-3">
            <p>
              New here?{' '}
              <button onClick={() => { rules.current!.open = false; setGuided(true); }} className="font-medium text-emerald-700 underline">
                Play the guided game
              </button>
              . It takes three turns.
            </p>
            <p>You have {TURNS} turns to build a web of species that depend on each other.</p>
            <p className="font-medium text-stone-800">Each turn, do one thing</p>
            <ul className="list-disc pl-5">
              <li><strong>Add</strong> one of the species offered. An animal can only go in if what it needs is already there.</li>
              <li>Not sure? Tap <strong>Read more</strong> on any card first. Reading doesn't use a turn.</li>
              <li><strong>Wait</strong> to save effort, or <strong>swap all</strong> of them for new ones. Both use a turn.</li>
              <li>Changed your mind? <strong>Undo</strong> takes back the last turn.</li>
              <li><strong>Pull out</strong> the invasive plant, once it has arrived. This uses a turn too.</li>
            </ul>
            <p className="font-medium text-stone-800">Effort</p>
            <ul className="list-disc pl-5">
              <li>You start with {STARTING_EFFORT} and gain {EFFORT_PER_TURN} each turn.</li>
              <li>
                A plant costs 1, an animal that eats plants {1 + COST_PER_STEP}, one that hunts it {1 + 2 * COST_PER_STEP}. A
                threatened species costs 1 more.
              </li>
              <li>
                Each day is set in woods, meadow or by the creek. A plant from elsewhere costs {AWAY_COST.plant} more, an animal{' '}
                {AWAY_COST.animal} more.
              </li>
              <li>An animal costs 1 less for each extra food your patch has for it, so plant what it eats first.</li>
            </ul>
            <p className="font-medium text-stone-800">Points</p>
            <ul className="list-disc pl-5">
              <li>
                An animal that eats plants is worth {STEP_POINTS[1]}, one that eats that animal {STEP_POINTS[2]}, and the next
                one up {STEP_POINTS[3]}. Plants are worth nothing alone, but everything needs them.
              </li>
              <li>Each link between two species: 1. A threatened species: {THREATENED_BONUS} extra.</li>
              <li>If the setback strikes and no animal has to leave: {HELD_BONUS}. Not if you paid to stop it.</li>
              <li>When a species goes, its points and its links go too.</li>
              <li>After every turn, the box under your score lists each point you gained or lost, and why.</li>
            </ul>
            <p className="font-medium text-stone-800">Two things to plan for</p>
            <ul className="list-disc pl-5">
              <li>
                <strong>Invasive plant:</strong> arrives after turn {INVADER_ARRIVES[0]}, {INVADER_ARRIVES[0] + 1} or {INVADER_ARRIVES[1]}. It smothers certain plants, named
                above your patch, until you pull it out.
              </li>
              <li>
                <strong>A setback:</strong> one of these, after turn {SETBACK_STRIKES[0]}, {SETBACK_STRIKES[0] + 1} or {SETBACK_STRIKES[1]}. You can pay {PROTECT_COST} effort and a turn to
                stop all but the blight.
                <ul className="mt-1 list-none space-y-1">
                  {Object.values(SETBACKS).map(({ id, icon, name, does }) => <li key={id}>{icon} <strong>{name}</strong>: {does}.</li>)}
                </ul>
              </li>
            </ul>
            <p>
              An animal that loses what it needs leaves, which can make others leave too, so give them more than one source.
              Select a species in your patch to see its links.
            </p>
          </div>
        </details>
      </div>
      {guided && guide ? <Guide board={guide} onDone={endGuide} /> : puzzle ? <Game key={puzzle.board.seed} puzzle={puzzle} day={today} /> : (
        <p className="py-8 text-center text-sm text-stone-500">
          The game needs more species. Turn on the Northeast PA pack in Settings.
        </p>
      )}
      {!(guided && guide) && <p className="text-xs text-stone-500">
          {seed === today ? "Today's patch is the same for everyone. " : 'This is a practice patch. '}
          <button
            onClick={() => changeSeed(seed === today ? `practice-${Math.random().toString(36).slice(2, 7)}` : today)}
            className="text-emerald-700 underline"
          >
            {seed === today ? 'Practice on a random patch' : "Back to today's patch"}
          </button>
        </p>}
      <p className="text-xs text-stone-500">
        The links come from this app's data. The rest is simplified: here, being eaten never removes a species.
      </p>
    </div>
  );
}
