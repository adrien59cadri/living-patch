import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDataset } from '../hooks/useDataset';
import { getCommonName } from '../lib/labels';
import { LONG_RULES, canHelp, isOver } from '../lib/game';
import type { Help } from '../lib/game';
import { ACTION_STYLE } from '../components/game/actionStyle';
import { newSeed, readLong, readMode, readPlace, saveLong, saveMode, savePlace } from '../lib/gameStorage';
import { connectedTo, helpFrom, patchesOf } from '../lib/patches';
import type { Patch } from '../lib/patches';
import { listed } from '../lib/points';
import { settingById } from '../lib/settings';
import type { Way } from '../../../pack-tools/lib/vocabulary';
import type { Deck, Line } from '../types';

/** One for each line, in the order of the pack. The name of a line is always next to its color */
const COLORS = ['#0f766e', '#b45309', '#6d28d9', '#be185d'];
const COLUMN = 110;
const ROW = 105;
const EDGE = { x: 52, y: 26, below: 72 };
/** How far apart lines run that share a piece of the way */
const BESIDE = 7;
const BY: Record<Way, string> = { stream: 'up and down the stream', air: 'through the air', birds: 'carried by water birds', water: 'by water and wind' };

const at = ({ map_spot: [column, row] }: Deck) => ({ x: EDGE.x + column * COLUMN, y: EDGE.y + row * ROW });

/** From one stop to the next: straight, or down first and then across, with a slanted corner */
function trackOf(from: { x: number; y: number }, to: { x: number; y: number }): string {
  if (from.x === to.x || from.y === to.y) return `L${to.x} ${to.y}`;
  const slant = 26;
  const down = Math.sign(to.y - from.y) * slant;
  const across = Math.sign(to.x - from.x) * slant;
  return `L${from.x} ${to.y - down} L${from.x + across} ${to.y} L${to.x} ${to.y}`;
}

function statusOf(patch: Patch | undefined): string {
  if (!patch) return 'No long game yet';
  const { state } = patch;
  const chapter = state.long?.chapter;
  if (!chapter) return `${state.patch.length} species`;
  if (chapter > 4 || (chapter === 4 && isOver(state))) return `Stands by itself · ${state.patch.length} species`;
  return `Chapter ${chapter} · ${state.patch.length} species`;
}

/** Every place to play, drawn like a metro map. Any stop can be played, in any order */
export default function MapPage() {
  const { species, symbiosis, decks, paths, lines, speciesById } = useDataset();
  const navigate = useNavigate();
  const [picked, setPicked] = useState(readPlace);
  const patches = useMemo(() => {
    const wildFirst = readMode() === 'wild';
    return new Map(decks.map(deck => [deck.id, patchesOf(deck, { species, symbiosis }, readLong, wildFirst)]));
  }, [decks, species, symbiosis]);
  const place = decks.find(d => d.id === picked) ?? decks[0];
  if (!place) return <p className="py-8 text-center text-sm text-stone-500">There is no place to play yet. Turn on the 0-base pack in Settings.</p>;

  const width = EDGE.x * 2 + Math.max(...decks.map(d => d.map_spot[0])) * COLUMN;
  const height = EDGE.y + EDGE.below + Math.max(...decks.map(d => d.map_spot[1])) * ROW;
  const deckOf = (id: string) => decks.find(d => d.id === id)!;
  const color = (line: Line) => COLORS[lines.indexOf(line) % COLORS.length];
  const iconOf = (deck: Deck) => (deck.lands.length > 1 ? '🌳' : settingById(deck.lands[0].land).icon);
  const names = (ids: string[]) => listed(ids.map(id => getCommonName(speciesById.get(id)?.common_name) || id), Infinity);
  const shelf = readMode() === 'wild' ? `${place.id}/wild` : place.id;
  const isEmpty = !readLong(shelf)?.moves.length;
  /** Goes to the long game there. With help, a new one starts, so only where nothing would be lost */
  const open = (help?: Help) => {
    if (help) saveLong(shelf, { seed: newSeed(), moves: [], rules: LONG_RULES, help });
    savePlace(place.id);
    if (readMode() === 'day') saveMode('long');
    navigate('/play');
  };

  return (
    <div className="space-y-4 text-sm text-stone-700">
      <div>
        <h1 className="text-2xl font-bold text-stone-800">Map of places</h1>
        <p className="mt-1">Play them in any order. What thrives in one patch can come over to a new one along the lines. It is drawn like a metro map, so distances are not real.</p>
      </div>

      <div className="rounded-lg border border-stone-200 bg-white p-2">
        <div className="relative mx-auto" style={{ maxWidth: width * 1.5, aspectRatio: `${width} / ${height}` }}>
          <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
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
          {decks.map(deck => {
            const { x, y } = at(deck);
            const isPicked = deck.id === place.id;
            const helps = patches.get(deck.id)!.some(p => canHelp(p.state));
            return (
              <button
                key={deck.id}
                onClick={() => setPicked(deck.id)}
                aria-pressed={isPicked}
                className="absolute flex w-[6.5rem] -translate-x-1/2 flex-col items-center text-center"
                style={{ left: `${(100 * x) / width}%`, top: `${(100 * (y - 19)) / height}%` }}
              >
                <span aria-hidden="true" className={`flex h-10 w-10 items-center justify-center rounded-full border-4 text-lg ${isPicked ? 'border-stone-900' : 'border-stone-500'} ${helps ? 'bg-emerald-200' : 'bg-white'}`}>{iconOf(deck)}</span>
                <span className={`mt-0.5 rounded bg-white px-1 leading-tight ${isPicked ? 'font-bold text-stone-900' : 'font-medium text-stone-800'}`}>{deck.name}</span>
                <span className="rounded bg-white px-1 text-[0.6875rem] leading-tight text-stone-600">{statusOf(patches.get(deck.id)![0]).replace(/ · .*/, '')}</span>
              </button>
            );
          })}
        </div>
        <p className="px-1 pt-1 text-xs text-stone-600"><span aria-hidden="true" className="mr-1 inline-block h-3 w-3 rounded-full border-2 border-stone-500 bg-emerald-200 align-[-2px]" />Green: this patch can help its neighbors.</p>
      </div>

      <section aria-label={place.name} className="space-y-3 rounded-lg border border-stone-200 bg-white p-4">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">{iconOf(place)} {place.name}</h2>
          <p>{place.near} · {statusOf(patches.get(place.id)![0])}</p>
        </div>
        <button onClick={() => open()} className="w-full rounded-lg bg-emerald-700 px-3 py-2 font-medium text-white hover:bg-emerald-800">{isEmpty ? 'Play here' : 'Go on here'}</button>
        <h3 className="font-semibold text-stone-900">What can come here from its neighbors</h3>
        <ul className="space-y-2">
          {connectedTo(place.id, paths, decks).map(({ deck, by, about }) => {
            const theirs = patches.get(deck.id)!;
            const help = theirs.map(p => helpFrom(p, place, by)).find(h => h !== null);
            return (
              <li key={deck.id} className="rounded-lg bg-stone-100 p-3">
                <p><strong>{iconOf(deck)} From your {deck.name}</strong>, {listed(by.map(way => BY[way]))}.</p>
                <p className="mt-1">
                  {help ? <>
                    {help.species.length > 0 && <>{names(help.species)} thrive there now and can come over. </>}
                    {help.seeds.length > 0 && <>You have seed of {names(help.seeds)}. </>}
                    {!isEmpty && 'Start a new game here to use it.'}
                  </> : theirs.length === 0 ? 'You have no long game there yet.'
                    : theirs.some(p => canHelp(p.state)) ? 'Nothing thrives there yet that can live here too.' : 'It can help once its first chapter is complete.'}
                </p>
                {help && isEmpty && <button onClick={() => open(help)} className={`${ACTION_STYLE} mt-2 w-full px-3 py-2`}>Start next to your {deck.name}</button>}
                <p className="mt-1 text-xs text-stone-600">{about}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Lines" className="space-y-2">
        {lines.map(line => (
          <div key={line.name} className="rounded-lg border border-stone-200 bg-white p-3" style={{ borderLeft: `6px solid ${color(line)}` }}>
            <h2 className="font-semibold text-stone-900">{line.name}</h2>
            <p>{line.about}</p>
            <p className="mt-1 text-xs text-stone-600">{line.stops.map(id => deckOf(id).name).join(' → ')}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
