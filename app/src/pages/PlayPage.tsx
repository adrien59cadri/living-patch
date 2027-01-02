import { trialMark } from '../lib/pondWeather';
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { REGIONS } from '../../../pack-tools/lib/vocabulary';
import { storyTools } from '../lib/campaign';
import { usePlaces } from '../hooks/usePlaces';
import { isOver } from '../lib/ground';
import { dailySeed } from '../lib/random';
import { LONG_RULES } from '../lib/rules';
import { totalOf } from '../lib/score';
import type { Board, GameState } from '../lib/board';
import { dayForPlace, begunPlaces, newSeed, readLong, readOpen, saveOpen, readLongBest, restartLong, saveLong, saveMode, saveLongBest, isNewPlayer, readBest, readMoves, readPlace, readSeed, readStoryCampaign, wasPractice, practiceTools, saveBest, saveGuideDone, saveMoves, savePlace, saveSeed, builtLadders, madeCorridors, openedStreams, saveLearned, worldLevel, hasBrokenDay, hasResetDay, hasStoredLong, keepUnreplayable } from '../lib/gameStorage';
import { firstsIn, saveFirsts, savePatchRecord } from '../lib/records';
import { usePuzzle } from '../hooks/usePuzzle';
import { longGameIn, wildGameIn } from '../lib/decks';
import type { Mode } from '../lib/gameStorage';
import { connectedTo, helpNow, nextDoor, pathsNow, withRiver } from '../lib/patches';
import { finishSummary } from '../lib/finishSummary';
import { asPlace } from '../lib/mapPlaces';
import { openPlaces, opensNow } from '../lib/opening';
import { PRACTICE, TODAY, WORLD, longPath, mapPath, worldTrail } from '../lib/playPaths';
import { riverMap } from '../lib/riverMaps';
import { realPlace } from '../lib/realLife';
import type { Deck } from '../types';
import { getCommonName } from '../lib/labels';
import { guideBoard } from '../lib/guide';
import { timelineOf } from '../lib/timeline';
import { ACTION_STYLE } from '../components/game/actionStyle';
import { Crumbs } from '../components/game/Crumbs';
import { Guide } from '../components/game/Guide';
import { NewGame } from '../components/game/NewGame';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { Opens } from '../components/game/Opens';
import { Game } from '../components/game/Game';
import type { Shelf } from '../components/game/Game';
import { archiveWorld } from './archiveWorld';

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
const longShelf = (board: Board, place: string, onState?: (state: GameState) => void): Shelf => ({
  read: () => readLong(place)?.moves ?? [],
  save: moves => saveLong(place, { seed: board.seed, moves, rules: board.rules, help: board.help, skirmishTools: board.skirmishTools }),
  best: () => readLongBest(place),
  saveBest: state => {
    savePatchRecord(board, state, place.replace('/wild', ''));
    return saveLongBest(place, state.long!.wishes);
  },
  earn: state => {
    onState?.(state);
    return saveFirsts(firstsIn(board, state));
  },
});

interface Props { mode: Mode; isPractice?: boolean }
const newPractice = () => `practice-${Math.random().toString(36).slice(2, 7)}`;

/** One kind of game in one place. The address says which, so going to another starts this page afresh */
export default function PlayPage(props: Props) {
  const { place } = useParams();
  return <Play key={`${props.mode}/${props.isPractice}/${place}`} {...props} asked={place} />;
}

function Play({ mode, isPractice = false, asked }: Props & { asked?: string }) {
  const { species, symbiosis, decks: places, paths, speciesById, storyDecks, storyCampaigns } = usePlaces(mode === 'day' && !isPractice);
  const { preferences } = useUserPreferences();
  const [today] = useState(() => dailySeed(new Date()));
  // A practice patch is kept for the day
  const [seed, setSeed] = useState(() => (!isPractice ? today : readSeed(today) === today ? newPractice() : readSeed(today)));
  const [placeId, setPlaceId] = useState(() => asked ?? readPlace());
  const decks = useMemo(() => mode === 'wild' ? places : places.filter(d => !d.life_of && !(mode === 'day' && d.settlement)), [places, mode]);
  const [previousPractice] = useState(() => isPractice && wasPractice() ? { place: readPlace(), seed: readSeed(today) } : null);
  const known = decks.find(d => d.id === placeId);
  const place = known ?? decks[0];
  const isLong = mode !== 'day';
  // The map this patch is on, and which of its places were still closed as this page was opened
  const map = useMemo(() => {
    if (!place || mode !== 'wild') return null;
    const all = decks.filter(d => d.region === place.region);
    const scope = { region: place.region, places: all.map(d => d.id) };
    const openWith = (begun: string[]) => (preferences.allPlaces ? scope.places : openPlaces(all, readOpen(scope), begun));
    const begun = begunPlaces(scope.places);
    const later = openWith([...begun, place.id]);
    // The first patch of a map closes the other places to begin with
    return { all, scope, isClosed: !openWith(begun).includes(place.id), closed: all.filter(d => !later.includes(d.id)) };
  }, [place, decks, mode, preferences.allPlaces]);
  const isClosed = !!map?.isClosed;
  // For the way back, and for "Go on"
  useEffect(() => {
    if (!place) return;
    savePlace(place.id);
    if (map) saveOpen(map.scope);
    if (!isClosed) saveMode(mode, place.id, isPractice);
  }, [mode, place, isPractice, map, isClosed]);
  const puzzleSeed = place && !isLong && !isPractice && place.state !== 'development' ? dayForPlace(today, place.id) : seed;
  const unlocked = useMemo(() => {
    if (mode !== 'long' && !isPractice) return [];
    return storyCampaigns.flatMap(campaign => {
      const save = readStoryCampaign(campaign.id);
      return save && storyTools(campaign, save, { decks: storyDecks, species, symbiosis }) || [];
    });
  }, [mode, isPractice, storyCampaigns, storyDecks, species, symbiosis]);
  const deal = usePuzzle(place && !isLong ? place : null, species, symbiosis, puzzleSeed);
  const puzzle = useMemo(() => {
    if (!isPractice || !deal) return deal;
    const skirmishTools = practiceTools(today, deal.board.seed, unlocked, previousPractice?.seed === seed && previousPractice.place === place?.id);
    return skirmishTools ? { ...deal, board: { ...deal.board, skirmishTools } } : deal;
  }, [deal, isPractice, today, seed, unlocked, previousPractice, place]);
  const [longSeed, setLongSeed] = useState<string | null>(null);
  // Each endless mode keeps its own game in each place
  const shelfId = place && (mode === 'wild' ? `${place.id}/wild` : place.id);
  // The whole world has one level. A single patch takes the one in Settings
  const begunAt = mode === 'wild' ? worldLevel() : null;
  const level = begunAt ?? preferences.level;
  // On the map a place has one start. A single patch can begin in several ways
  const mapStart = mode === 'wild' ? place?.on_map?.start : undefined;
  const trialSuffix = trialMark(place?.id, mode === 'wild', preferences);
  const longBoard = useMemo(() => {
    if (!place || !isLong) return null;
    const saved = readLong(shelfId);
    if (!saved && hasStoredLong(shelfId)) return null;
    if (!saved || (longSeed && longSeed !== saved.seed)) {
      const seed = longSeed ?? newSeed(mapStart, false, level) + trialSuffix;
      return mode === 'wild' ? wildGameIn(place, species, symbiosis, seed, LONG_RULES, withRiver(helpNow(place, paths, decks, { species, symbiosis }) ?? undefined, place.id, paths, openedStreams(), builtLadders())) : longGameIn(place, species, symbiosis, seed, LONG_RULES, undefined, unlocked);
    }
    try {
      const rules = saved.rules;
      return mode === 'wild' ? wildGameIn(place, species, symbiosis, saved.seed, rules, saved.help) : longGameIn(place, species, symbiosis, saved.seed, rules, saved.help, saved.skirmishTools);
    } catch (error) {
      console.error('Could not reconstruct the saved game:', error);
      return null;
    }
    // A change of level is for the next game, not for one on the screen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, decks, shelfId, species, symbiosis, paths, mode, isLong, longSeed, unlocked]);
  const connected = useMemo(() => (place && longBoard && !longBoard.standsAlone ? connectedTo(place.id, pathsNow(paths, openedStreams(), madeCorridors()), decks) : []), [place, paths, decks, longBoard]);
  const startLong = (start?: string, isSlow?: boolean) => {
    const seed = newSeed(start ?? mapStart, isSlow, level) + trialSuffix;
    saveLong(shelfId, { seed, moves: [], rules: LONG_RULES, ...(mode === 'long' && { skirmishTools: unlocked }), ...(mode === 'wild' && { help: withRiver(helpNow(place, paths, decks, { species, symbiosis }) ?? undefined, place.id, paths, openedStreams(), builtLadders()) }) });
    setLongSeed(seed);
    return seed;
  };
  // Counts restarts, as the game begins again on the same board
  const [run, setRun] = useState(0);
  const restart = () => {
    restartLong(shelfId);
    setRun(n => n + 1);
  };
  const guide = useMemo(() => guideBoard(species, symbiosis), [species, symbiosis]);
  const [params, setParams] = useSearchParams();
  const selectedRiver = riverMap(params.get('map'));
  const river = selectedRiver && selectedRiver.region === place?.region && selectedRiver.places.includes(place.id) ? selectedRiver : undefined;
  const backToMap = place ? mapPath(place.region) + (river ? `?map=${river.id}` : '') : WORLD;
  const [isNew, setIsNew] = useState(isNewPlayer);
  // Only offer the new-game choice on arrival from the menu, never again on reload.
  const [trial] = useState(() => params.get('trial') ?? undefined);
  useEffect(() => {
    if (params.has('trial')) {
      const rest = new URLSearchParams(params);
      rest.delete('trial');
      setParams(rest, { replace: true });
    }
  }, [params, setParams]);
  const guided = isNew || params.has('guide');
  const isGuided = guided && guide !== null;
  const [recoveryError, setRecoveryError] = useState(false);
  const restored = useMemo(() => {
    if (isGuided || !place) return { line: null, broken: false };
    const board = isLong ? longBoard : puzzle?.board;
    const exists = isLong ? hasStoredLong(shelfId) : !!board && hasBrokenDay(today, board.seed);
    if (!board) return { line: null, broken: isLong && exists };
    if (!isLong && exists) return { line: null, broken: true };
    try {
      const line = timelineOf(board, isLong ? readLong(shelfId)?.moves ?? [] : readMoves(today, board.seed));
      return { line, broken: !line };
    } catch (error) {
      console.error('Could not replay the saved game:', error);
      return { line: null, broken: true };
    }
  }, [isGuided, place, isLong, longBoard, puzzle, shelfId, today, run]);
  useEffect(() => {
    if (isPractice && puzzle && !restored.broken) saveSeed(today, seed, puzzle.board.seed, puzzle.board.skirmishTools);
  }, [isPractice, puzzle, restored.broken, seed, today]);
  const recover = () => {
    try {
      keepUnreplayable(isLong ? 'long' : 'day');
      if (isLong) {
        const seed = startLong();
        const saved = readLong(shelfId);
        if (saved?.seed !== seed || saved.moves.length !== 0) throw new Error('The new game was not saved.');
      } else if (puzzle) {
        saveMoves(today, puzzle.board.seed, []);
        if (!hasResetDay(today, puzzle.board.seed)) throw new Error('The new game was not saved.');
      }
      setRecoveryError(false);
      setRun(n => n + 1);
    } catch (error) {
      console.error('Could not safely restart the saved game:', error);
      setRecoveryError(true);
    }
  };
  const endGuide = () => {
    saveGuideDone();
    setIsNew(false);
    setParams(river ? { map: river.id } : {}, { replace: true });
    window.scrollTo(0, 0);
  };
  const navigate = useNavigate();
  const changePlace = (id: string) => (isLong ? navigate(longPath(id)) : setPlaceId(id));
  // A place of a pack that is turned off
  if (mode === 'wild' && decks.length > 0 && !known) return <Navigate to={WORLD} replace />;
  // The map says what opens it
  if (isClosed) return <Navigate to={backToMap} replace />;
  // A direct link to an unstarted place must not bypass available help.

  return (
    <div className="space-y-4">
      <div>
        <Crumbs trail={mode === 'wild' && place ? river ? [['World', WORLD], [river.name, backToMap]] : worldTrail(place.region, REGIONS[place.region].label) : []} />
        <h1 className="text-2xl font-bold text-stone-800">{isGuided ? 'Your first patch' : mode === 'wild' && place ? asPlace(place, longBoard?.setting.id).name : isLong ? 'Long game' : isPractice ? 'Practice' : "Today's patch"}</h1>
        <p className="text-sm text-stone-600 mt-1">
          {mode === 'wild' && !isGuided ? 'Care for the land, and animals come.' : 'Add species that depend on each other. The longer the food chain, the more points.'}
        </p>
        {place && !isGuided && (mode === 'wild' ? <p className="mt-1 text-sm text-stone-600"><span aria-hidden="true">📍</span> {place.near} · {place.species.length} species</p> : <PlacePicker places={decks} place={place} onChange={changePlace} />)}
        <p className="mt-1 text-sm"><Link to="/play/how" className="inline-block py-1 font-medium text-emerald-700 underline">How to play</Link> <span aria-hidden="true">·</span> <Link to={place ? realPlace(place.id) : '/real'} className="inline-block py-1 font-medium text-emerald-700 underline">{place?.real?.fictional ? 'The research behind this place' : 'The real place'}</Link></p>
      </div>
      {!isGuided && place?.state === 'development' && <p className="rounded-lg bg-amber-50 p-3 text-sm"><strong>🚧 In development.</strong> {place.missing}</p>}
      {!isGuided && longBoard && <p className="text-sm text-stone-700">{finishSummary(longBoard.setting.id, longBoard.rules ?? 0, !!longBoard.settlement)}</p>}
      {!isGuided && mode === 'long' && longBoard && !longBoard.standsAlone && (
        <p className="text-sm text-stone-600">You began this game when long games still counted for your world, so it goes on doing so. A new one stands alone.</p>
      )}
      {!isGuided && !restored.broken && longBoard && <NewGame key={shelfId} trial={trial} hasSave={!!readLong(shelfId)} canBeSlow={preferences.betaSlow} level={level} isWorldLevel={begunAt !== null} isWorld={mode === 'wild'} onStart={startLong} onRestart={restart} starts={place.starts} helpNow={() => (place && mode === 'wild' ? helpNow(place, paths, decks, { species, symbiosis }) : null)} brought={place && mode === 'wild' ? withRiver(undefined, place.id, paths, openedStreams(), builtLadders())?.brought : undefined} nameOf={id => getCommonName(speciesById.get(id)?.common_name) ?? id} />}
      {isGuided ? <Guide board={guide} onDone={endGuide} next={isLong ? 'Go to your patch' : "Play today's patch"} />
        : restored.broken ? <section role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm">
          <p>This saved game can’t be replayed. It has not been replaced. You can leave it as it is, or keep a recovery copy and start over.</p>
          <button onClick={recover} className={`${ACTION_STYLE} mt-3 px-3 py-2`}>Keep a copy and start over</button>
          {recoveryError && <p role="alert" className="mt-2">Could not complete the restart. Reload before trying again; the original is unchanged or kept in a recovery copy.</p>}
        </section>
        : longBoard && restored.line ? <Game key={`${mode}/${longBoard.seed}/${run}`} initialLine={restored.line} board={longBoard} goal={null} region={place.region} shelf={longShelf(longBoard, shelfId, map ? state => saveOpen(map.scope, opensNow(place.id, { board: longBoard, state }, map.all)) : undefined)} place={place.id} mode={mode} connected={connected.map(c => asPlace(c.deck))} world={() => archiveWorld(place.id, connected.map(c => c.deck), place.region)} saveLearned={saveLearned} mapOf={mode === 'wild' ? state => ({
          path: backToMap, name: asPlace(place, longBoard.setting.id).name,
          nextDoor: nextDoor({ deck: place, board: longBoard, state }, pathsNow(paths, openedStreams(), madeCorridors()), decks, id => begunPlaces([id]).length > 0,
            id => !map?.closed.some(d => d.id === id) || readOpen(map.scope).includes(id) || opensNow(place.id, { board: longBoard, state }, map.all).includes(id)),
        }) : undefined} opens={map && place.state !== 'development' ? state => <Opens place={place.id} closed={map.closed.map(d => asPlace(d))} kept={readOpen(map.scope)} board={longBoard} state={state} /> : undefined} />
        : puzzle && restored.line ? <Game key={`${puzzle.board.seed}/${run}`} initialLine={restored.line} board={puzzle.board} goal={puzzle.goal} shelf={shelfOfDay(puzzle.board, today)} place={place.id} mode={mode} world={() => archiveWorld(place.id, [])} />
        : puzzle === undefined ? <p role="status" className="py-8 text-center text-sm text-stone-600">Preparing {isPractice ? 'your' : "today's"} patch…</p> : (
        <p className="py-8 text-center text-sm text-stone-500">
          The game needs more species. Turn on the 0-base pack in Settings.
        </p>
      )}
      {!isGuided && !isLong && !restored.broken && (
        <p className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
          {isPractice ? 'This is a practice patch.' : "Today's patch is the same for everyone."}
          {isPractice && <button onClick={() => setSeed(newPractice())} className={`${ACTION_STYLE} px-3 py-1.5`}>Another practice patch</button>}
          <Link to={isPractice ? TODAY : PRACTICE} className={`${ACTION_STYLE} px-3 py-1.5`}>{isPractice ? "Back to today's patch" : 'Practice on a random patch'}</Link>
        </p>
      )}
      <p className="text-xs text-stone-500">
        The links come from this app's data. The rest is simplified: numbers, speeds and prices are game rules.
      </p>
    </div>
  );
}
