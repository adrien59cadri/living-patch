import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { usePlaces } from '../hooks/usePlaces';
import { usePacksStore } from '../stores/packs';
import { getCommonName } from '../lib/labels';
import { isOver } from '../lib/ground';
import { CORRIDOR_COST, MOST_SEEDS, LADDER_COST, OPEN_COST } from '../lib/numbers';
import { canHelp } from '../lib/nursery';
import { LONG_RULES } from '../lib/rules';
import { WORLD, mapPath, patchPath } from '../lib/playPaths';
import { realPlace } from '../lib/realLife';
import { Restart, WorldOverview } from '../components/game/WorldOverview';
import { MapTransfer } from '../components/game/MapTransfer';
import { Crumbs } from '../components/game/Crumbs';
import { Research, ResearchCounts } from '../components/game/Research';
import { researchLabel } from '../lib/research';
import { Special } from '../components/game/Special';
import { asPlace, mapLand } from '../lib/mapPlaces';
import { featuresOfMap, featuresOfPlace } from '../lib/features';
import type { Help } from '../lib/board';
import { ACTION_STYLE } from '../components/game/actionStyle';
import { begunPlaces, builtLadders, corridorOf, madeCorridors, newSeed, openedStreams, readLearned, readLong, readOpen, readPlace, saveLong, saveOpen, worldLevel } from '../lib/gameStorage';
import { connectedTo, crossers, MOST_WALKING, helpFrom, patchesOf, pathsNow, withRiver } from '../lib/patches';
import type { Patch } from '../lib/patches';
import { openPlaces, opensNow } from '../lib/opening';
import { trialMark } from '../lib/pondWeather';
import { WaitsFor } from '../components/game/Opens';
import { listed } from '../lib/points';
import { learnedIn } from '../lib/tree';
import { firstsIn, saveFirsts, saveMapRecord, savePatchRecord } from '../lib/records';
import { useUserPreferences } from '../hooks/useUserPreferences';
import type { WorldMove } from '../lib/tree';
import { TechTree } from '../components/game/TechTree';
import { settingById } from '../lib/settings';
import { REGIONS } from '../../../pack-tools/lib/vocabulary';
import type { Way } from '../../../pack-tools/lib/vocabulary';
import type { Deck, Line, Path, Species } from '../types';

/** One for each line, in the order of the pack. The name of a line is always next to its color */
const COLORS = ['#0f766e', '#b45309', '#6d28d9', '#be185d'];
/** The pack that holds the places in France */
const FRANCE = 'france-base';
const COLUMN = 110;
const ROW = 124;
const EDGE = { x: 52, y: 26, below: 72 };
/** How far apart lines run that share a piece of the way */
const BESIDE = 7;
const BY: Record<Way, string> = { stream: 'up and down the stream', air: 'through the air', birds: 'carried by water birds', water: 'by water and wind', land: 'on foot, over the corridor' };

const WAY_ICON: Record<Way, string> = { stream: '🐟', air: '🐦', birds: '🦆', water: '💧', land: '🐾' };

const at = ({ map_spot: [column, row] }: Pick<Deck, 'map_spot'>) => ({ x: EDGE.x + column * COLUMN, y: EDGE.y + row * ROW });

/** On the longest straight piece of the track, clear of the names under the stops, which can take two lines */
function middleOf(from: { x: number; y: number }, to: { x: number; y: number }) {
  return from.x === to.x ? { x: from.x, y: Math.max(from.y, to.y) - 34 } : { x: (from.x + to.x) / 2, y: to.y };
}

/** From one stop to the next: straight, or down first and then across, with a slanted corner */
function trackOf(from: { x: number; y: number }, to: { x: number; y: number }): string {
  if (from.x === to.x || from.y === to.y) return `L${to.x} ${to.y}`;
  const slant = 26;
  const down = Math.sign(to.y - from.y) * slant;
  const across = Math.sign(to.x - from.x) * slant;
  return `L${from.x} ${to.y - down} L${from.x + across} ${to.y} L${to.x} ${to.y}`;
}

/** What the patches of a map open as they are now */
const openedNow = (map: Deck[], patches: Map<string, Patch[]>) => map.flatMap(d => patches.get(d.id)!.filter(p => p.board.animalsCome).flatMap(p => opensNow(d.id, p, map)));

/** The game the map opens: the one where animals come by themselves. One played with cards still helps the neighbors */
const wildOf = (patches: Patch[]) => patches.find(p => p.board.animalsCome);

function statusOf(patch: Patch | undefined): string {
  if (!patch) return 'Not started yet';
  const { state } = patch;
  const chapter = state.long?.chapter;
  if (!chapter) return `${state.patch.length} species`;
  if (chapter > 4 || (chapter === 4 && isOver(state))) return `Stands by itself · ${state.patch.length} species`;
  return `Chapter ${chapter} · ${state.patch.length} species`;
}

const KINDS: [string, string][] = [['bird', 'Birds'], ['insect', 'Insects'], ['mammal', 'Mammals'], ['plant', 'Plants'], ['fish', 'Fish']];
/** What can go between two places, by kind, for those who want to see all of it */
function Crossers({ species }: { species: Species[] }) {
  const groups = [...KINDS.map(([kind, name]) => ({ name, of: species.filter(s => s.id.startsWith(`${kind}_`)) })),
    { name: 'Others', of: species.filter(s => !KINDS.some(([kind]) => s.id.startsWith(`${kind}_`))) }].filter(g => g.of.length > 0);
  return (
    <details className="mt-2">
      <summary className="cursor-pointer py-1 font-medium text-emerald-800">{species.length} species could cross: {listed(groups.map(g => `${g.of.length} ${g.of.length === 1 ? g.name.toLowerCase().replace(/s$/, '') : g.name.toLowerCase()}`), Infinity)}</summary>
      {groups.map(g => <p key={g.name} className="mt-1"><strong>{g.name}:</strong> {listed(g.of.map(s => getCommonName(s.common_name)), Infinity)}</p>)}
    </details>
  );
}

/** A stream that is blocked, or was, and what opening it does */
function Stream({ path, isBlocked, hasLadder, to, from, names }: { path: Path; isBlocked: boolean; hasLadder: boolean; to: Deck; from: Deck; names: (ids: string[]) => string }) {
  const { what, about, source, ladder, brings } = path.opens!;
  return (
    <div className={`rounded-lg p-3 ${isBlocked ? 'bg-amber-50' : 'bg-sky-50'}`}>
      <p>{isBlocked
        ? <><strong>🚧 {what} {what.endsWith('s') ? 'block' : 'blocks'} the stream.</strong> From your patch in {from.name}, from chapter 2 on, you can take {what.endsWith('s') ? 'them' : 'it'} out for {OPEN_COST} effort. Then {names(brings)} can come to every new game in {to.name} without a card, and all life of the stream can cross from your patch.</>
        : <><strong>🐟 You opened the stream.</strong> What it lets through in every new game in {to.name}, without a card: {names(brings)}.</>}</p>
      {ladder && isBlocked && <p className="mt-2"><strong>🪜 {hasLadder ? `You built ${ladder.name.toLowerCase()}.` : `Or build ${ladder.name.toLowerCase()} for ${LADDER_COST}.`}</strong> {hasLadder ? 'It lets' : 'It would let'} {names(ladder.brings)} up, and nothing else.</p>}
      <p className="mt-1 text-xs text-stone-600">{about} <a href={source} target="_blank" rel="noopener noreferrer" className="underline">Source ↗</a></p>
      {ladder && isBlocked && <p className="mt-1 text-xs text-stone-600">{ladder.about} <a href={ladder.source} target="_blank" rel="noopener noreferrer" className="underline">Source ↗</a></p>}
    </div>
  );
}

/** A road that keeps animals from walking across, or the corridor over it */
function Road({ what, isJoined, a, b, walkers }: { what: string; isJoined: boolean; a: Deck; b: Deck; walkers: Species[] }) {
  const names = listed(walkers.map(s => getCommonName(s.common_name)), Infinity);
  return (
    <div className={`rounded-lg p-3 ${isJoined ? 'bg-emerald-50' : 'bg-amber-50'}`}>
      {isJoined
        ? <p><strong>🐾 You made a wildlife corridor.</strong> Up to {MOST_WALKING} kinds of animals can now walk to a new game from a patch next to it. They must live well there. These can: {names}.</p>
        : <p><strong>🚗 {what} is in the way.</strong> Once you have played in both places, make a wildlife corridor from your patch in {a.name} or {b.name}, from chapter 2 on, for {CORRIDOR_COST} effort. Then these could walk across: {names}.</p>}
      <p className="mt-1 text-xs text-stone-600">The road is made up. In studies these animals used passages under roads, or fewer of them died where there was one. <a href="https://digitalcommons.usu.edu/wild_facpub/777" target="_blank" rel="noopener noreferrer" className="underline">Why corridors help ↗</a></p>
    </div>
  );
}

/** Every place to play, drawn like a metro map. What is done in one opens others (opening.ts) */
export default function MapPage({ legacy = false }: { legacy?: boolean }) {
  const { species, symbiosis, decks: dealt, paths: drawn, lines: allLines, planned: allPlanned, speciesById } = usePlaces();
  const { togglePack, loadingPackIds, enabledPackIds } = usePacksStore();
  const navigate = useNavigate();
  const { region: shown } = useParams();
  const [query] = useSearchParams();
  const requested = query.get('place');
  const [picked, setPicked] = useState(() => requested ?? readPlace());
  const transferred = useRef(false);
  const [cleared, setCleared] = useState(0);
  // Counts the taps on a place where there is something to choose, to bring that choice into view
  const [asked, setAsked] = useState(0);
  // A place that can't be played yet, to read about
  const [idea, setIdea] = useState<string | null>(requested === 'oyster_reef' ? 'Oyster reef' : null);
  const choice = useRef<HTMLElement>(null);
  useEffect(() => {
    if (asked > 0) choice.current?.scrollIntoView();
  }, [asked]);
  const opened = openedStreams();
  const ladders = builtLadders();
  const corridors = madeCorridors();
  const { preferences, setPreferences } = useUserPreferences();
  const paths = pathsNow(drawn, opened, corridors);
  // The way between two places that was tapped, to see what can cross
  const [tapped, setWay] = useState<string | null>(null);
  const way = paths.find(p => p.between.join() === tapped) ?? null;
  const isBlocked = (path: Path) => !!path.opens && !opened.includes(path.opens.to);
  const patches = useMemo(() => {
    return new Map(dealt.map(deck => [deck.id, patchesOf(deck, { species, symbiosis }, readLong)]));
    // `cleared` is there to look again once the map is started over
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealt, species, symbiosis, cleared]);
  const decks = useMemo(() => dealt.map(deck => patches.get(deck.id)![0]?.deck ?? asPlace(deck)), [dealt, patches]);
  // Keep the scores, also of patches from before there were achievements, and what only the whole map shows
  useEffect(() => {
    if (transferred.current) { transferred.current = false; return; }
    for (const [id, all] of patches) for (const { board, state } of all) {
      savePatchRecord(board, state, id);
      saveFirsts(firstsIn(board, state));
    }
    for (const region of new Set(decks.map(d => d.region))) {
      const there = decks.filter(d => d.region === region);
      saveOpen({ region, places: there.map(d => d.id) }, openedNow(there, patches));
      const rooted = there.flatMap(d => patches.get(d.id)!.filter(p => p.board.animalsCome && canHelp(p.state)));
      saveMapRecord(region, rooted, LONG_RULES);
      const streams = drawn.filter(p => p.opens && there.some(d => d.id === p.opens!.to));
      const open = openedStreams();
      saveFirsts([
        ...(rooted.length === there.length ? ['all_places' as const] : []),
        ...(streams.length > 0 && streams.every(p => open.includes(p.opens!.to)) ? ['all_rivers' as const] : []),
      ]);
    }
  }, [patches, decks, drawn]);
  const chosen = decks.find(d => d.id === picked && (!shown || d.region === shown)) ?? decks.find(d => d.region === shown) ?? decks[0];
  if (!chosen) return <p className="py-8 text-center text-sm text-stone-500">There is no place to play yet. Turn on the 0-base pack in Settings.</p>;

  // One map for each region. The place that is picked says which is open
  const regions = [...new Set([...decks, ...allPlanned].map(d => d.region))];
  const here = decks.filter(d => d.region === chosen.region);
  const ids = here.map(d => d.id);
  const begun = begunPlaces(ids);
  const openIds = preferences.allPlaces ? ids : openPlaces(here, [...readOpen({ region: chosen.region, places: ids }), ...openedNow(here, patches)], begun);
  const isOpen = (id: string) => openIds.includes(id);
  // Without a tap, a map shows a place that can be played
  const place = asked > 0 || requested || isOpen(chosen.id) ? chosen : here.find(d => isOpen(d.id)) ?? chosen;
  const planned = allPlanned.filter(p => p.region === place.region);
  // Met in a place the player has begun, on any map
  const met = featuresOfMap(decks.filter(d => begunPlaces([d.id]).length > 0));
  const special = featuresOfMap(here);
  const about = planned.find(p => p.name === idea);
  const isUnfinished = (region: string) => decks.some(p => p.region === region && p.state === 'development');
  const making = here.filter(p => p.state === 'development');
  const lines = allLines.filter(l => l.stops.every(id => here.some(d => d.id === id)));
  const spots = [...here, ...planned].map(d => d.map_spot);
  const width = EDGE.x * 2 + Math.max(...spots.map(([column]) => column)) * COLUMN;
  const height = EDGE.y + EDGE.below + Math.max(...spots.map(([, row]) => row)) * ROW;
  const deckOf = (id: string) => decks.find(d => d.id === id)!;
  const color = (line: Line) => COLORS[lines.indexOf(line) % COLORS.length];
  const iconOf = (deck: Deck) => patches.get(deck.id)![0]?.board.setting.icon ?? settingById(mapLand(deck) ?? 'woods').icon;
  const names = (ids: string[]) => listed(ids.map(id => getCommonName(speciesById.get(id)?.common_name) || id), Infinity);
  const tracks = paths.filter(p => p.between.every(id => here.some(d => d.id === id)));
  // A river runs where fish can swim across, or could once a dam or pipe is out of the way
  const rivers = tracks.filter(p => p.opens || p.by.includes('stream'));
  const blockedRivers = rivers.filter(p => p.opens);
  const reconnected = blockedRivers.filter(p => !isBlocked(p)).length;
  const laddersOnly = blockedRivers.filter(p => isBlocked(p) && ladders.includes(p.opens!.to)).length;
  const members = here.flatMap(d => patches.get(d.id)!.filter(p => p.board.animalsCome));
  const learned = [...new Set([...readLearned(place.region), ...members.flatMap(p => learnedIn(p.board, p.state))])];
  const done: Record<WorldMove, boolean> = {
    share: members.some(p => p.state.long?.isShared), open: reconnected > 0,
    corridor: tracks.some(p => corridors.includes(corridorOf(p.between[0], p.between[1]))),
  };
  const onReset = () => {
    setCleared(n => n + 1);
    setAsked(0);
    setWay(null);
    setIdea(null);
  };
  const addPack = !regions.includes('france') && (
    <button onClick={() => { void togglePack(FRANCE); }} disabled={loadingPackIds.includes(FRANCE)} className={`${ACTION_STYLE} px-3 py-2`}>
      {loadingPackIds.includes(FRANCE) ? 'Adding France…' : 'Add the map of France (in progress)'}
    </button>
  );
  if (legacy) return <Navigate to={mapPath(place.region)} replace />;
  if (!shown) return <WorldOverview {...{ decks, patches, planned: allPlanned, paths: drawn, opened, onReset, addPack }} />;
  const ideas = allPlanned.filter(p => p.region === shown);
  if (shown !== place.region && ideas.length) return <section className="space-y-3">
    <Crumbs trail={[[ 'World', WORLD ]]} />
    <h1 className="text-2xl font-bold">{REGIONS[ideas[0].region].label}</h1>
    <p>Only ideas are visible. To play unfinished places, turn on “Show places in development on the map” in <Link to="/settings" className="underline">Settings</Link>.</p>
    {ideas.map(p => <details key={p.name} className="rounded-lg border bg-white p-3">
      <summary>{p.icon} {p.name} · {researchLabel(p.research)}</summary><p>{p.about}</p><Research research={p.research} />
      {p.real && <Link className="underline" to={realPlace(p.name)}>Learn more about the real place</Link>}
    </details>)}
  </section>;
  if (shown !== place.region) return <Navigate to={WORLD} replace />;
  /** Both directions of one way: what could cross, and what the player's patches would send now */
  const between = (path: Path, [a, b]: Deck[]) => (
    <section aria-label={`Between ${a.name} and ${b.name}`} className="space-y-2 rounded-lg border border-stone-200 bg-white p-4">
      <h2 className="text-lg font-semibold text-stone-900">{iconOf(a)} {a.name} ↔ {iconOf(b)} {b.name}</h2>
      <p>Life gets across {listed(path.by.map(by => BY[by]), Infinity)}. The rest can’t cross by itself. You can carry seed of up to {MOST_SEEDS} plants.</p>
      {[[a, b], [b, a]].map(([from, to]) => {
        const help = patches.get(from.id)!.map(p => helpFrom(p, to, path.by, true)).find(h => h !== null);
        return (
          <p key={from.id}><strong>{from.name} → {to.name}:</strong> {help
            ? `${names([...help.species, ...help.seeds, ...(help.stock ?? [])])} would come to a new game now.`
            : patches.get(from.id)!.length === 0 ? 'you have not played there yet.'
              : patches.get(from.id)!.some(p => canHelp(p.state)) ? 'nothing thrives there yet that can live here too.' : 'it can help once its first chapter is complete.'}</p>
        );
      })}
      {path.opens && <Stream path={path} isBlocked={isBlocked(path)} hasLadder={ladders.includes(path.opens.to)} to={deckOf(path.opens.to)} from={path.opens.to === a.id ? b : a} names={names} />}
      {path.road && <Road what={path.road.what} isJoined={path.by.includes('land')} a={a} b={b} walkers={crossers(a, b, ['land'], species)} />}
      <Crossers species={crossers(a, b, path.by, species)} />
      <p className="text-xs text-stone-600">{path.about}</p>
    </section>
  );
  /** The blocked streams a place can open for others, and the one that keeps fish out of it */
  const opensFrom = (id: string) => tracks.filter(p => isBlocked(p) && p.between.includes(id) && p.opens!.to !== id);
  const roadsAt = (id: string) => tracks.filter(p => p.road && !p.by.includes('land') && p.between.includes(id));
  const blockedTo = (id: string) => tracks.find(p => isBlocked(p) && p.opens!.to === id);
  const otherEnd = (path: Path, id: string) => deckOf(path.between.find(other => other !== id)!);
  const streams = tracks.filter(p => p.opens);
  const openers = [...new Set(streams.map(p => otherEnd(p, p.opens!.to).name))];
  const where: Record<WorldMove, string> = {
    share: 'In any patch of this map with a nursery, so from chapter 3 on. It helps the places on the lines next to it.',
    open: streams.length === 0 ? 'No place on this map has a blocked stream.' : `Only from ${listed(openers, Infinity)}, from chapter 2 on. 🔑 It leads to ${listed(streams.map(p => deckOf(p.opens!.to).name), Infinity)}, so it pays to open it before you play there.`,
    corridor: `Only where a road is in the way: ${listed(tracks.filter(p => p.road).map(p => p.between.map(id => deckOf(id).name).join(' ↔ ')), Infinity)}. From chapter 2 on.`,
  };
  const isEmptyAt = (id: string) => !readLong(`${id}/wild`);
  const isEmpty = isEmptyAt(place.id);
  // Places to choose between. With everything open there is no choice to point out
  const next = openIds.length === ids.length && begun.length === 0 ? [] : here.filter(d => d.in_short && isOpen(d.id) && isEmptyAt(d.id));
  /** Goes to the game there, keeping selected help with the new game. */
  const open = (id: string, help?: Help) => {
    if (help) saveLong(`${id}/wild`, { seed: newSeed(deckOf(id).on_map?.start, false, worldLevel() ?? preferences.level) + trialMark(id, true, preferences), moves: [], rules: LONG_RULES, help: withRiver(help, id, drawn, opened, ladders) });
    navigate(`${patchPath(deckOf(id))}${query.get('trial') === 'betaSlow' ? '?trial=betaSlow' : ''}`);
  };
  const helpersOf = (deck: Deck) => connectedTo(deck.id, paths, decks).flatMap(({ deck: other, by }) => {
    const help = patches.get(other.id)!.map(p => helpFrom(p, deck, by, true)).find(h => h !== null);
    return help ? [help] : [];
  });
  /** A tap plays there. Only where there is more than one way to start a new game, the player chooses first */
  const tap = (deck: Deck) => {
    setIdea(null);
    if (isOpen(deck.id) && (!isEmptyAt(deck.id) || helpersOf(deck).length === 0)) return open(deck.id);
    setPicked(deck.id);
    setWay(null);
    setAsked(n => n + 1);
  };

  return (
    <div className="space-y-4 text-sm text-stone-700">
      <div>
        <Crumbs trail={[['World', WORLD]]} />
        <h1 className="text-2xl font-bold text-stone-800">Map of places</h1>
        <p className="mt-1">{openIds.length === ids.length ? 'Tap a place to play there, in any order.' : begun.length === 0 ? 'Begin in one of the places below. What you do there opens the others.' : 'Tap a place to play there. What you do in one opens others, so the order matters. Tap a 🔒 to see what it waits for.'} You care for the land and animals come by themselves{lines.length > 0 && ', also from your other patches along the lines'}. It is drawn like a metro map, so distances are not real.</p>
        {next.length > 0 && (
          <section aria-label={begun.length === 0 ? 'Where to begin' : 'Where next'} className="mt-3">
            <h2 className="font-semibold text-stone-900">{begun.length === 0 ? 'Where do you begin?' : 'New places are open'}</h2>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {next.map(deck => (
                <button key={deck.id} onClick={() => tap(deck)} aria-label={`Go to ${deck.name}. ${deck.in_short}`} className="rounded-lg border border-emerald-700 bg-white p-3 text-left hover:bg-emerald-50">
                  <span className="block font-semibold text-stone-900"><span aria-hidden="true">{iconOf(deck)}</span> {deck.name}</span>
                  <span className="mt-1 block text-stone-600">{deck.in_short}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        <p className="mt-1"><Link to="/play/records" className="inline-block py-1 font-medium text-emerald-700 underline">🏆 Achievements</Link> <span aria-hidden="true">·</span> <Link to="/real" className="inline-block py-1 font-medium text-emerald-700 underline">🌍 In real life</Link></p>
        {regions.length > 1 ? (
          <div role="group" aria-label="Which map" className="mt-3 flex flex-wrap gap-2">
            {regions.map(region => (
              <button
                key={region}
                aria-pressed={region === place.region}
                onClick={() => { setPicked(decks.find(d => d.region === region)?.id ?? null); setWay(null); setIdea(null); navigate(mapPath(region), { replace: true }); }}
                className={`rounded-full border px-3 py-1.5 font-medium ${region === place.region ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-stone-400 bg-white text-stone-800'}`}
              >{REGIONS[region].label}{isUnfinished(region) && <span className="font-normal"> · in development</span>}</button>
            ))}
          </div>
        ) : addPack}
      </div>

      {making.map(deck => <p key={deck.id} role="note" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2">
        🚧 <strong>{deck.name} · In development.</strong> {deck.missing}
      </p>)}

      <div className="rounded-lg border border-stone-200 bg-white p-2">
        {blockedRivers.length > 0 && (
          <p className="px-1 pb-1 text-xs font-medium text-sky-900"><span aria-hidden="true">{reconnected === blockedRivers.length ? '🏅' : '🌊'} </span>{reconnected === blockedRivers.length ? 'Every river runs free' : `Rivers reconnected: ${reconnected} of ${blockedRivers.length}${laddersOnly > 0 ? `, and ${laddersOnly} with a ladder` : ''}`}</p>
        )}
        <div className="relative mx-auto" style={{ maxWidth: width * 1.5, aspectRatio: `${width} / ${height}` }}>
          <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
            {/* The water, under the lines. Broken where something blocks it */}
            {rivers.map(path => {
              const [from, to] = path.between.map(id => at(deckOf(id)));
              return <path key={path.between.join()} data-river={!isBlocked(path) ? 'open' : ladders.includes(path.opens!.to) ? 'ladder' : 'blocked'} d={`M${from.x} ${from.y} ${trackOf(from, to)}`} fill="none" stroke="#7dd3fc" strokeWidth={22} strokeOpacity={isBlocked(path) ? 0.75 : 0.6} strokeLinejoin="round" strokeLinecap={isBlocked(path) ? 'butt' : 'round'} strokeDasharray={isBlocked(path) ? '7 9' : undefined} />;
            })}
            {lines.map(line => {
              const beside = (lines.indexOf(line) - (lines.length - 1) / 2) * BESIDE;
              const stops = line.stops.map(id => at(deckOf(id)));
              return (
                <path
                  key={line.name}
                  transform={`translate(${beside} ${beside})`}
                  d={stops.map((stop, i) => (i === 0 ? `M${stop.x} ${stop.y}` : trackOf(stops[i - 1], stop))).join(' ')}
                  fill="none" stroke={color(line)} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round"
                />
              );
            })}
          </svg>
          {planned.map(({ name, icon, research, ...spot }) => {
            const { x, y } = at(spot);
            return (
              <button key={name} onClick={() => { setIdea(name); setWay(null); }} aria-pressed={idea === name} className="absolute flex w-[6.5rem] -translate-x-1/2 flex-col items-center text-center" style={{ left: `${(100 * x) / width}%`, top: `${(100 * (y - 19)) / height}%` }}>
                <span aria-hidden="true" className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed text-lg ${idea === name ? 'border-stone-900' : 'border-stone-400'} bg-stone-50`}><span className="opacity-50 grayscale">{icon}</span></span>
                <span className="mt-0.5 max-w-[5rem] px-0.5 text-xs leading-tight text-stone-600">{name}</span>
                <span className="px-1 text-[0.6875rem] leading-tight text-stone-600">{researchLabel(research)}</span>
              </button>
            );
          })}
          {here.map(deck => {
            const { x, y } = at(deck);
            const isPicked = way ? way.between.includes(deck.id) : deck.id === place.id;
            const helps = patches.get(deck.id)!.some(p => canHelp(p.state));
            return (
              <button
                key={deck.id}
                onClick={() => tap(deck)}
                aria-current={!way && isPicked ? 'true' : undefined}
                className="absolute flex w-[6.5rem] -translate-x-1/2 flex-col items-center text-center"
                style={{ left: `${(100 * x) / width}%`, top: `${(100 * (y - 19)) / height}%` }}
              >
                <span aria-hidden="true" className={`flex h-10 w-10 items-center justify-center rounded-full border-4 text-lg ${isPicked ? 'border-stone-900' : 'border-stone-500'} ${helps ? 'bg-emerald-200' : isOpen(deck.id) ? 'bg-white' : 'bg-stone-200'} relative`}>
                  {isOpen(deck.id) ? iconOf(deck) : '🔒'}
                  {opensFrom(deck.id).length > 0 && <span className="absolute -right-3 -top-2 rounded-full border border-stone-400 bg-white px-0.5 text-xs">🔑</span>}
                </span>
                <span className={`mt-0.5 rounded bg-white px-1 leading-tight ${isPicked ? 'font-bold text-stone-900' : 'font-medium text-stone-800'}`}>{deck.state === 'development' && '🚧 '}{deck.name}</span>
                <span className="rounded bg-white px-1 text-[0.6875rem] leading-tight text-stone-600">{isOpen(deck.id) ? statusOf(wildOf(patches.get(deck.id)!)).replace(/ · .*/, '') : 'Not open yet'}</span>
                {opensFrom(deck.id).length > 0 && <span className="sr-only">Can open a blocked stream</span>}
              </button>
            );
          })}
          {tracks.map(path => {
            const [a, b] = path.between.map(deckOf);
            const { x, y } = middleOf(at(a), at(b));
            return (
              <button
                key={path.between.join()}
                onClick={() => { setWay(path.between.join()); setIdea(null); }}
                aria-pressed={way === path}
                aria-label={`What can cross between ${a.name} and ${b.name}${isBlocked(path) ? ', stream blocked' : ''}${path.road && !path.by.includes('land') ? ', road in the way' : ''}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border-2 px-1.5 py-1 text-xs leading-none ${way === path ? 'border-stone-900 bg-emerald-100' : 'border-stone-400 bg-white'}`}
                style={{ left: `${(100 * x) / width}%`, top: `${(100 * y) / height}%` }}
              >
                {path.by.map(by => WAY_ICON[by]).join('')}{isBlocked(path) && (ladders.includes(path.opens!.to) ? '🪜' : '🚧')}{path.road && !path.by.includes('land') && '🚗'}
              </button>
            );
          })}
        </div>
        {special.length > 0 && <p className="px-1 pt-1 text-xs text-stone-600">✨ Special features met: {special.filter(f => met.includes(f)).length} of {special.length} · {special.map(f => <span key={f.id}><span aria-hidden="true">{f.icon}</span><span className="sr-only">{f.name[preferences.speciesLanguage]}, </span> </span>)}</p>}
        {planned.length > 0 && <ResearchCounts playable={here.length} planned={planned} />}
        {tracks.length > 0 && <p className="px-1 pt-1 text-xs text-stone-600">Tap the signs on the lines to see what can cross: {listed([...new Set(tracks.flatMap(p => p.by))].map(by => `${WAY_ICON[by]} ${BY[by]}`), Infinity)}.{tracks.some(isBlocked) && ' 🚧 A blocked stream. 🔑 The place it can be opened from.'}{laddersOnly > 0 && ' 🪜 Blocked, but a few kinds climb the ladder.'}{rivers.length > 0 && ' Blue: water, dashed where something blocks it.'}{tracks.some(p => p.road && !p.by.includes('land')) && ' 🚗 A road in the way of those on foot.'}</p>}
        {tracks.length > 0 && <p className="px-1 pt-1 text-xs text-stone-600"><span aria-hidden="true" className="mr-1 inline-block h-3 w-3 rounded-full border-2 border-stone-500 bg-emerald-200 align-[-2px]" />Green: this patch can help its neighbors.</p>}
      </div>

      {tracks.length > 0 && <TechTree learned={learned} done={done} where={where} />}

      {about && (
        <section aria-label={about.name} className="space-y-1 rounded-lg border border-dashed border-stone-400 bg-white p-4">
          <h2 className="text-lg font-semibold text-stone-900">{about.icon} {about.name}</h2>
          {about.name === 'Oyster reef' && place.region === 'northeast_pa' ? <>
            <p>This patch uses the Maryland to Maine guide. Adding it also shows places in development.</p>
            <button className={ACTION_STYLE} disabled={loadingPackIds.includes('maryland-to-maine')} onClick={async () => {
              setPreferences({ ...preferences, showDevelopment: true });
              if (!enabledPackIds.includes('maryland-to-maine')) await togglePack('maryland-to-maine');
              setPicked('oyster_reef');
              setAsked(n => n + 1);
            }}>Show Oyster reef on the map</button>
          </> : <p className="font-medium">You can’t play here yet.</p>}
          <p>{about.about}</p>
          <Research research={about.research} />
          {about.real && <p><Link to={realPlace(about.name)} className="inline-block py-1 font-medium text-emerald-700 underline">🌍 Learn more about the real place</Link></p>}
        </section>
      )}
      {way && between(way, way.between.map(deckOf))}
      {!way && !about && <section ref={choice} aria-label={place.name} className="scroll-mt-16 space-y-3 rounded-lg border border-stone-200 bg-white p-4">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">{iconOf(place)} {place.name}</h2>
          <p>{place.near} · {isOpen(place.id) ? statusOf(wildOf(patches.get(place.id)!)) : '🔒 Not open yet'}</p>
          {place.real && <p><Link to={realPlace(place.id)} className="inline-block py-1 font-medium text-emerald-700 underline">🌍 Learn more about the real place</Link></p>}
          {isOpen(place.id) && isEmpty && helpersOf(place).length > 0 && <p className="mt-1 font-medium text-emerald-800">{helpersOf(place).length === 1 ? 'A patch of yours next door can help.' : 'Several patches of yours next door can help. Choose one below.'}</p>}
        </div>
        {!isOpen(place.id) && <WaitsFor deck={place} map={here} patchOf={id => wildOf(patches.get(id)!)} />}
        {!isOpen(place.id) && <p className="text-xs text-stone-600">You can also open every place in <Link to="/settings" className="text-emerald-700 underline">Settings</Link>.</p>}
        {isOpen(place.id) && (!isEmpty || helpersOf(place).length === 0) && <button onClick={() => open(place.id)} className="w-full rounded-lg bg-emerald-700 px-3 py-2 font-medium text-white hover:bg-emerald-800">{!isEmpty ? 'Go on here' : 'Play here'}</button>}
        {(opensFrom(place.id).length > 0 || blockedTo(place.id)) && (
          <ul aria-label="Streams" className="space-y-2">
            {opensFrom(place.id).map(p => (
              <li key={p.opens!.to} className="rounded-lg bg-sky-50 p-3"><strong>🔑 {p.opens!.what} block{p.opens!.what.endsWith('s') ? '' : 's'} the way to {deckOf(p.opens!.to).name}.</strong> From here you can take {p.opens!.what.endsWith('s') ? 'them' : 'it'} out ({OPEN_COST} effort, from chapter 2). {names(p.opens!.brings)} can then come to every new game there.{ladders.includes(p.opens!.to) ? ' Until then only a few climb your ladder.' : p.opens!.ladder ? ' A ladder costs less, but only a few climb it.' : ''}</li>
            ))}
            {[blockedTo(place.id)].flatMap(p => (p ? [p] : [])).map(p => (
              <li key={p.between.join()} className="rounded-lg bg-amber-50 p-3"><strong>🚧 {p.opens!.what} keep{p.opens!.what.endsWith('s') ? '' : 's'} out {names(p.opens!.brings)}.</strong> Play {otherEnd(p, place.id).name} first and open the stream there, and a new game here starts with more life.{ladders.includes(place.id) && ' Your ladder already lets a few kinds up.'}</li>
            ))}
          </ul>
        )}
        {roadsAt(place.id).length > 0 && (
          <p className="rounded-lg bg-stone-50 p-3"><strong>🚗 Roads cut it off from {listed(roadsAt(place.id).map(p => otherEnd(p, place.id).name), Infinity)}.</strong> Once you have played on both sides, a wildlife corridor lets animals walk across ({CORRIDOR_COST} effort each, from chapter 2).</p>
        )}
        {connectedTo(place.id, paths, decks).length > 0 && <h3 className="font-semibold text-stone-900">What can come here from its neighbors</h3>}
        <ul className="space-y-2">
          {connectedTo(place.id, paths, decks).map(({ deck, by, about }) => {
            const theirs = patches.get(deck.id)!;
            const help = theirs.map(p => helpFrom(p, place, by, true)).find(h => h !== null);
            return (
              <li key={deck.id} className="rounded-lg bg-stone-100 p-3">
                <p><strong>{iconOf(deck)} From your {deck.name}</strong>, {listed(by.map(way => BY[way]))}.</p>
                <p className="mt-1">
                  {help ? <>
                    {help.species.length > 0 && <>{names(help.species)} thrive there now and can come over. </>}
                    {help.seeds.length > 0 && <>You have seed of {names(help.seeds)}. </>}
                    {help.stock && <>Its nursery raises {names(help.stock)} for you. </>}
                    {!isEmpty && 'Start a new game here to use it.'}
                  </> : theirs.length === 0 ? 'You have not played there yet.'
                    : theirs.some(p => canHelp(p.state)) ? 'Nothing thrives there yet that can live here too.' : 'It can help once its first chapter is complete.'}
                </p>
                {help && isEmpty && isOpen(place.id) && <button onClick={() => open(place.id, help)} className={`${ACTION_STYLE} mt-2 w-full px-3 py-2`}>Start next to your {deck.name}</button>}
                <Crossers species={crossers(deck, place, by, species)} />
                <p className="mt-1 text-xs text-stone-600">{about}</p>
              </li>
            );
          })}
        </ul>
        <Special key={place.id} title="Special here" features={featuresOfPlace(place)} fresh={featuresOfPlace(place).filter(f => !met.includes(f))} />
        <Research research={place.research} />
      </section>}

      <section aria-label="Lines" className="space-y-2">
        {lines.map(line => (
          <div key={line.name} className="rounded-lg border border-stone-200 bg-white p-3" style={{ borderLeft: `6px solid ${color(line)}` }}>
            <h2 className="font-semibold text-stone-900">{line.name}</h2>
            <p>{line.about}</p>
            <p className="mt-1 text-xs text-stone-600">{line.stops.map(id => deckOf(id).name).join(' → ')}</p>
          </div>
        ))}
      </section>
      <MapTransfer key={"transfer-" + place.region} here={here} refresh={() => { transferred.current = true; onReset(); }} />
      <Restart key={place.region} decks={here} region={place.region} onReset={onReset} />
    </div>
  );
}
