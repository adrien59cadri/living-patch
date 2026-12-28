import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDataset } from '../hooks/useDataset';
import { LONG_RULES, dailySeed, isOver,  totalOf } from '../lib/game';
import type { Board, Help } from '../lib/game';
import { newSeed, readLong, readLongBest, readMode, restartLong, saveLong, saveMode, saveLongBest, isNewPlayer, readBest, readMoves, readPlace, readSeed, saveBest, saveGuideDone, saveMoves, savePlace, saveSeed, builtLadders, madeCorridors, openedStreams } from '../lib/gameStorage';
import { firstsIn, saveFirsts, savePatchRecord } from '../lib/records';
import { longGameIn, puzzleIn, wildGameIn } from '../lib/decks';
import type { Mode } from '../lib/gameStorage';
import { connectedTo, helpFrom, patchesOf, pathsNow, withRiver } from '../lib/patches';
import { realPlace } from '../lib/realLife';
import type { Deck } from '../types';
import { getCommonName } from '../lib/labels';
import { guideBoard } from '../lib/guide';
import { ACTION_STYLE } from '../components/game/actionStyle';
import { Guide } from '../components/game/Guide';
import { NewGame } from '../components/game/NewGame';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { Game } from '../components/game/Game';
import type { Shelf } from '../components/game/Game';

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
  saveBest: state => {
    savePatchRecord(board, state, place.replace('/wild', ''));
    return saveLongBest(place, state.long!.wishes);
  },
  earn: state => saveFirsts(firstsIn(board, state)),
});


export default function PlayPage() {
  const { species, symbiosis, decks, paths, speciesById } = useDataset();
  const { preferences } = useUserPreferences();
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
      const [seed, help] = [longSeed ?? newSeed(undefined, false, preferences.level), withRiver(undefined, place.id, paths, openedStreams(), builtLadders())];
      return mode === 'wild' ? wildGameIn(place, species, symbiosis, seed, LONG_RULES, help) : longGameIn(place, species, symbiosis, seed, LONG_RULES, LONG_RULES, help);
    }
    const rules = saved.rules ?? 1;
    return mode === 'wild' ? wildGameIn(place, species, symbiosis, saved.seed, rules, saved.help) : longGameIn(place, species, symbiosis, saved.seed, rules, rules, saved.help);
    // A change of level is for the next game, not for one on the screen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, shelfId, species, symbiosis, paths, mode, isLong, longSeed]);
  const connected = useMemo(() => (place && mode !== 'day' ? connectedTo(place.id, pathsNow(paths, openedStreams(), madeCorridors()), decks) : []), [place, paths, decks, mode]);
  /** What the player's other patches could give a new game here. Their games are played back for it, so only when asked */
  const offers = () => connected.flatMap(({ deck, by }) => {
    // The patch that was played in the same way comes first. Only one of the two is offered
    const patches = patchesOf(deck, { species, symbiosis }, readLong, mode === 'wild');
    return patches.map(patch => helpFrom(patch, place, by, mode === 'wild')).find(help => help !== null) ?? [];
  });
  const startLong = (help?: Help, start?: string, isSlow?: boolean) => {
    const seed = newSeed(start, isSlow, preferences.level);
    saveLong(shelfId, { seed, moves: [], rules: LONG_RULES, help: withRiver(help, place.id, paths, openedStreams(), builtLadders()) });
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
        <p className="mt-1 text-sm">{decks.length > 1 && <><Link to="/play/map" className="inline-block py-1 font-medium text-emerald-700 underline">Map of places</Link> <span aria-hidden="true">·</span> </>}<Link to="/play/records" className="inline-block py-1 font-medium text-emerald-700 underline">Achievements</Link> <span aria-hidden="true">·</span> <Link to="/play/how" className="inline-block py-1 font-medium text-emerald-700 underline">How to play</Link> <span aria-hidden="true">·</span> <Link to={place ? realPlace(place.id) : '/real'} className="inline-block py-1 font-medium text-emerald-700 underline">The real place</Link> <span aria-hidden="true">·</span> <Link to="/settings" className="inline-block py-1 font-medium text-emerald-700 underline">Try new features</Link></p>
      </div>
      {preferences.betaCampaign && !(guided && guide) && (
        <Link to="/play/campaign" className="block rounded-lg border border-emerald-700 bg-white p-3 text-sm text-stone-700 no-underline hover:bg-emerald-50"><strong className="text-emerald-800">🏞️ Campaign: bring the creek back</strong> <span className="text-xs">(trial)</span><br />Six missions over one year, on patches that you come back to</Link>
      )}
      {!(guided && guide) && (
        <div role="group" aria-label="Kind of game" className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-stone-200 p-1 text-sm">
          {([['day', "Today's patch"], ['long', 'Long game'], ['wild', 'Let them come']] as [Mode, string][]).map(([id, name]) => (
            <button key={id} onClick={() => changeMode(id)} aria-pressed={mode === id} className={`rounded-md px-1 py-1.5 font-medium ${mode === id ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-700'}`}>
              {name}
            </button>
          ))}
        </div>
      )}
      {!(guided && guide) && longBoard && <NewGame key={shelfId} canBeSlow={preferences.betaSlow} level={preferences.level} onStart={startLong} onRestart={restart} starts={place.starts} offers={offers} brought={place && withRiver(undefined, place.id, paths, openedStreams(), builtLadders())?.brought} nameOf={id => getCommonName(speciesById.get(id)?.common_name) ?? id} />}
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
