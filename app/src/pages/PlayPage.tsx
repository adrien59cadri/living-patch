import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDataset } from '../hooks/useDataset';
import {
  BLIGHT_STRIKES, INVADER_ARRIVES, THREATENED_BONUS, TURNS,
  buildBoard, canAdd, dailySeed, isBlocked, isFungus, isOver, isPlant, isThreatened, linksOf, nameOf,
  plantAtRisk, play, replay, scoreOf, startGame, unlockedBy, unmetNeeds,
} from '../lib/game';
import type { Board, GameState, Move } from '../lib/game';
import { readBest, readMoves, readSeed, saveBest, saveMoves, saveSeed } from '../lib/gameStorage';
import { getFormIcon } from '../lib/designTokens';
import { regionsOf } from '../lib/occurrences';

const points = (n: number) => `${n} point${n === 1 ? '' : 's'}`;

/** The species photo, or an icon when there is none or it can't load (offline, for example). */
function Photo({ board, id, className }: { board: Board; id: string; className: string }) {
  const { image, form } = board.speciesById.get(id)!;
  const [failed, setFailed] = useState(false);
  return (
    <span aria-hidden="true" className={`shrink-0 inline-flex items-center justify-center overflow-hidden rounded-md bg-stone-100 ${className}`}>
      {image?.url && !failed
        ? <img src={image.url} alt="" loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
        : getFormIcon(form)}
    </span>
  );
}

function Coming({ board, state }: { board: Board; state: GameState }) {
  const risk = plantAtRisk(board, state.patch);
  const inTurns = (turn: number) => {
    const n = turn - state.turn;
    return n === 1 ? 'after this turn' : `in ${n} turns`;
  };
  return (
    <ul className="text-sm text-stone-700 space-y-1">
      {board.invader && state.turn < INVADER_ARRIVES && (
        <li>
          ⚠️ <strong>{nameOf(board, board.invader.species.id)}</strong> invades {inTurns(INVADER_ARRIVES)}. It smothers{' '}
          {board.invader.targets.map(id => nameOf(board, id)).join(', ')}.
        </li>
      )}
      {state.turn < BLIGHT_STRIKES && (
        <li>
          🍂 <strong>Blight</strong> strikes {inTurns(BLIGHT_STRIKES)}. It kills the plant that most animals rely on
          {risk ? <>: right now, <strong>{nameOf(board, risk)}</strong></> : null}.
        </li>
      )}
    </ul>
  );
}

function RowCard({ board, state, id, onAdd }: { board: Board; state: GameState; id: string; onAdd: () => void }) {
  const species = board.speciesById.get(id)!;
  const playable = canAdd(board, state, id);
  const links = linksOf(board, state.patch, id);
  const gain = scoreOf(board, [...state.patch, id]).total - scoreOf(board, state.patch).total;
  const unmet = unmetNeeds(board, state.patch, id);
  // "Can't live without milkweed" says it all; listing other foods as well would mislead
  const critical = unmet.filter(need => need.kind === 'critical');
  const missing = critical.length > 0 ? critical : unmet;
  const unlocks = playable ? unlockedBy(board, state, id) : [];
  const name = nameOf(board, id);

  return (
    <li className={`rounded-lg border p-3 ${playable ? 'border-stone-300 bg-white' : 'border-stone-200 bg-stone-100'}`}>
      <div className="flex items-start gap-3">
        <Photo board={board} id={id} className="h-14 w-14 text-2xl" />
        <div className="flex-1 min-w-0">
          <p className="font-medium text-stone-800">
            {name}
            {isThreatened(species) && (
              <span className="ml-2 text-xs text-amber-800 bg-amber-100 rounded px-1.5 py-0.5">
                Threatened +{THREATENED_BONUS}
              </span>
            )}
          </p>
          {isBlocked(board, state, id) ? (
            <p className="text-sm text-red-800">Pull out {nameOf(board, board.invader!.species.id)} first.</p>
          ) : missing.length > 0 ? (
            missing.map(need => (
              <p key={need.phrase} className="text-sm text-stone-600">
                {need.kind === 'food' ? 'Needs food: ' : "Can't live without "}
                {need.providers.map(p => nameOf(board, p)).join(' or ')}
              </p>
            ))
          ) : links.length > 0 ? (
            links.map(l => (
              <p key={l.from + l.to} className="text-sm text-stone-600">
                {l.from === id
                  ? `${l.phrase} ${nameOf(board, l.to)}`
                  : `${nameOf(board, l.from)} ${l.phrase} it`}
              </p>
            ))
          ) : (
            <p className="text-sm text-stone-500">No links with your patch yet</p>
          )}
          {unlocks.length > 0 && (
            <p className="text-sm text-emerald-800">Lets in {unlocks.map(u => nameOf(board, u)).join(', ')}</p>
          )}
        </div>
        <button
          onClick={onAdd}
          disabled={!playable}
          aria-label={playable ? `Add ${name} for ${points(gain)}` : `${name} can't be added yet`}
          className="shrink-0 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:bg-stone-200 disabled:text-stone-500"
        >
          {playable ? `Add +${gain}` : 'Not yet'}
        </button>
      </div>
    </li>
  );
}

function Patch({ board, state }: { board: Board; state: GameState }) {
  const [selected, setSelected] = useState<string | null>(null);
  const risk = state.turn < BLIGHT_STRIKES ? plantAtRisk(board, state.patch) : null;
  const shown = selected && state.patch.includes(selected) ? selected : null;
  const links = shown ? linksOf(board, state.patch, shown) : [];
  const linked = new Set(links.flatMap(l => [l.from, l.to]));
  const layers = [
    { label: 'Animals', ids: state.patch.filter(id => !isPlant(board.speciesById.get(id)!) && !isFungus(board.speciesById.get(id)!)) },
    { label: 'Plants', ids: state.patch.filter(id => isPlant(board.speciesById.get(id)!)) },
    { label: 'Fungi', ids: state.patch.filter(id => isFungus(board.speciesById.get(id)!)) },
  ].filter(l => l.ids.length > 0);

  return (
    <section aria-label="Your patch" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 space-y-3">
      {layers.map(layer => (
        <div key={layer.label}>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-emerald-900">{layer.label}</h2>
          <div className="mt-1 flex flex-wrap gap-2">
            {layer.ids.map(id => (
              <button
                key={id}
                onClick={() => setSelected(id === shown ? null : id)}
                aria-pressed={id === shown}
                className={[
                  'inline-flex items-center gap-2 rounded-lg border bg-white py-1 pl-1 pr-2.5 text-sm text-stone-800 text-left',
                  id === shown ? 'border-emerald-700 ring-2 ring-emerald-700'
                    : linked.has(id) ? 'border-emerald-600 ring-1 ring-emerald-600' : 'border-stone-300',
                ].join(' ')}
              >
                <Photo board={board} id={id} className="h-8 w-8" />
                <span>
                  {nameOf(board, id)}
                  <span className="text-stone-500"> · {linksOf(board, state.patch, id).length}<span className="sr-only"> links</span></span>
                  {id === risk && <span title="The blight would take this one"> 🍂<span className="sr-only">at risk from the blight</span></span>}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="text-sm text-stone-700" aria-live="polite">
        {!shown ? 'Select a species to see its links.' : links.length === 0 ? `${nameOf(board, shown)} has no links here yet.` : (
          <ul>{links.map(l => <li key={l.from + l.to}>{nameOf(board, l.from)} {l.phrase} {nameOf(board, l.to)}</li>)}</ul>
        )}
      </div>
    </section>
  );
}

function Result({ board, state, best, onAgain }: { board: Board; state: GameState; best: number; onAgain: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  const score = scoreOf(board, state.patch);
  const text = `Build a Patch ${board.seed}: ${points(score.total)}\n🌿 ${score.species} species  🔗 ${score.links} links  ⭐ ${score.threatened} threatened`;
  const share = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Copied. Paste it anywhere.');
    } catch {
      setCopied(text);
    }
  };
  return (
    <section aria-label="Result" className="rounded-xl border border-stone-300 bg-white p-4 space-y-2">
      <h2 className="text-xl font-bold text-stone-800">{points(score.total)}</h2>
      <p className="text-sm text-stone-700">
        {score.species} species, {score.links} links between them, {score.threatened} threatened.
        {' '}Your best for this patch: {best}.
      </p>
      <div className="flex flex-wrap gap-2">
        <button onClick={share} className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800">
          Copy result
        </button>
        <button onClick={onAgain} className="rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-800 hover:bg-stone-50">
          Try this patch again
        </button>
      </div>
      {copied && <p role="status" className="text-sm text-stone-700 whitespace-pre-line">{copied}</p>}
      <h3 className="pt-2 text-sm font-semibold text-stone-800">Read about what you brought in</h3>
      <p className="text-sm">
        {state.patch.map((id, i) => (
          <span key={id}>
            {i > 0 && ', '}
            <Link to={`/species/${id}`} className="text-emerald-700 underline">{nameOf(board, id)}</Link>
          </span>
        ))}
      </p>
    </section>
  );
}

function Game({ board, day }: { board: Board; day: string }) {
  const [game, setGame] = useState(() => {
    const moves = readMoves(day, board.seed);
    const state = replay(board, moves);
    return state ? { state, moves } : { state: startGame(board), moves: [] };
  });
  const { state } = game;
  const [best, setBest] = useState(() => readBest(board.seed));
  const over = isOver(state);
  const score = scoreOf(board, state.patch);

  const move = (m: Move) => {
    const next = play(board, state, m);
    if (next === state) return;
    const moves = [...game.moves, m];
    setGame({ state: next, moves });
    saveMoves(day, board.seed, moves);
    if (isOver(next)) setBest(saveBest(board.seed, scoreOf(board, next.patch).total));
  };

  const restart = () => {
    setGame({ state: startGame(board), moves: [] });
    saveMoves(day, board.seed, []);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium text-stone-800">{over ? 'Finished' : `Turn ${state.turn + 1} of ${TURNS}`}</p>
        <p className="text-sm text-stone-700">
          <strong className="text-lg text-stone-900">{score.total}</strong> points · best {best}
        </p>
      </div>

      {over && <Result board={board} state={state} best={best} onAgain={restart} />}
      {!over && <Coming board={board} state={state} />}

      {state.news.length > 0 && (
        <ul aria-live="polite" aria-label="What just happened" className="rounded-lg bg-stone-100 p-3 text-sm text-stone-800">
          {state.news.map((line, i) => <li key={i}>{line}</li>)}
        </ul>
      )}

      {state.invaderPresent && board.invader && (
        <div className="flex items-center gap-3 rounded-lg border border-red-300 bg-red-50 p-3">
          <p className="flex-1 text-sm text-red-900">
            <strong>{nameOf(board, board.invader.species.id)}</strong> smothers{' '}
            {board.invader.targets.map(id => nameOf(board, id)).join(', ')} at the end of every turn.
          </p>
          {!over && (
            <button
              onClick={() => move({ type: 'pull' })}
              className="shrink-0 rounded-lg bg-red-700 px-3 py-2 text-sm font-medium text-white hover:bg-red-800"
            >
              Pull it out
            </button>
          )}
        </div>
      )}

      <Patch board={board} state={state} />

      {!over && (
        <section aria-label="Choose one">
          <div className="flex items-center justify-between gap-3 mb-2">
            <h2 className="text-sm font-semibold text-stone-800">Choose one to add</h2>
            <button onClick={() => move({ type: 'swap' })} className="text-sm text-emerald-700 hover:underline">
              Swap all (uses a turn)
            </button>
          </div>
          <ul className="space-y-2">
            {state.row.map(id => (
              <RowCard key={id} board={board} state={state} id={id} onAdd={() => move({ type: 'add', id })} />
            ))}
          </ul>
        </section>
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
  const regions = useMemo(() => [...new Set(species.flatMap(regionsOf))].sort(), [species]);
  const board = useMemo(() => {
    // The same region for everyone, whatever other packs they have switched on
    for (const region of ['northeast_pa', ...regions]) {
      const found = buildBoard(species, symbiosis, region, seed);
      if (found) return found;
    }
    return null;
  }, [species, symbiosis, regions, seed]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-stone-800">Build a Patch</h1>
        <p className="text-sm text-stone-600 mt-1">
          You have {TURNS} turns to build a living patch. Plants can always go in. An animal needs its food there first,
          and leaves if that disappears.
        </p>
        <p className="text-sm text-stone-600 mt-1">
          Each species is worth 1 point, each link between two of them 1 more, and a threatened species {THREATENED_BONUS} extra.
        </p>
        <details className="mt-2 text-sm text-stone-600">
          <summary className="cursor-pointer font-medium text-emerald-700">How to play</summary>
          <div className="mt-2 space-y-2 rounded-lg border border-stone-200 bg-white p-3">
            <p>Build a web of species that depend on each other, and score as many points as you can.</p>
            <p className="font-medium text-stone-800">Each turn, do one thing</p>
            <ul className="list-disc pl-5">
              <li><strong>Add</strong> one of the species offered. An animal can only go in if what it needs is already there.</li>
              <li><strong>Swap all</strong> of them for new ones.</li>
              <li><strong>Pull out</strong> the invasive plant, once it has arrived.</li>
            </ul>
            <p className="font-medium text-stone-800">Two things to plan for</p>
            <ul className="list-disc pl-5">
              <li>
                <strong>Invasive plant:</strong> arrives after turn {INVADER_ARRIVES}. It smothers certain plants, named at
                the top of the game, until you pull it out.
              </li>
              <li>
                <strong>Blight:</strong> strikes after turn {BLIGHT_STRIKES} and kills the plant that most of your animals
                rely on.
              </li>
            </ul>
            <p>
              An animal that loses what it needs leaves, which can make others leave too, so give them more than one source.
              Select a species in your patch to see its links.
            </p>
          </div>
        </details>
      </div>
      {board ? <Game key={board.seed} board={board} day={today} /> : (
        <p className="py-8 text-center text-sm text-stone-500">
          The game needs more species. Turn on the Northeast PA pack in Settings.
        </p>
      )}
      <p className="text-xs text-stone-500">
        {seed === today ? "Today's patch is the same for everyone. " : 'This is a practice patch. '}
        <button
          onClick={() => changeSeed(seed === today ? `practice-${Math.random().toString(36).slice(2, 7)}` : today)}
          className="text-emerald-700 underline"
        >
          {seed === today ? 'Practice on a random patch' : "Back to today's patch"}
        </button>
      </p>
      <p className="text-xs text-stone-500">
        The links come from this app's data. The rest is simplified: here, being eaten never removes a species.
      </p>
    </div>
  );
}
