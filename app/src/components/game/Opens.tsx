import { Link } from 'react-router-dom';
import type { Deck } from '../../types';
import type { Board, GameState } from '../../lib/board';
import { opensNow, progressOf, waitText } from '../../lib/opening';
import { mapPath } from '../../lib/playPaths';

const FIRST_CHAPTER = 'Finish chapter 1';

/** What opens a place, any one of these, and how far the player's patches are */
export function WaitsFor({ deck, map, patchOf }: { deck: Deck; map: Deck[]; patchOf: (id: string) => { board: Board; state: GameState } | undefined }) {
  if (!deck.waits_for) return <p>It opens once you finish chapter 1 in one patch on this map.</p>;
  return (
    <>
      <p>{deck.waits_for.length > 1 ? 'Any one of these opens it:' : 'This opens it:'}</p>
      <ul className="space-y-2">
        {deck.waits_for.map(({ place, what, about }) => {
          const { now, needed } = progressOf(what, patchOf(place));
          return (
            <li key={place + what} className="rounded-lg bg-stone-100 p-3">
              <p><strong>In {map.find(d => d.id === place)?.name}:</strong> {waitText(what)}. <span className="whitespace-nowrap text-stone-600">{now} of {needed}</span></p>
              <p className="mt-1 text-xs text-stone-600">{about}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** What the patch on the screen can open. `closed` were so when the page was opened, and `kept` are open by now */
export function Opens({ place, closed, kept, board, state }: { place: string; closed: Deck[]; kept: string[]; board: Board; state: GameState }) {
  const now = [...kept, ...opensNow(place, { board, state }, closed)];
  const here = closed.flatMap(deck => {
    const waits = deck.waits_for?.find(w => w.place === place);
    return waits || !deck.waits_for ? [{ deck, isOpen: now.includes(deck.id), text: waits ? waitText(waits.what) : FIRST_CHAPTER, progress: waits && progressOf(waits.what, { board, state }) }] : [];
  });
  if (here.length === 0) return null;
  return (
    <section aria-label="Places this patch opens" className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800">
      <ul className="space-y-1" aria-live="polite">
        {here.map(({ deck, isOpen, text, progress }) => (
          <li key={deck.id}>{isOpen
            ? <><span aria-hidden="true">🔓</span> <strong>{deck.name} is open.</strong> <Link to={mapPath(deck.region)} className="text-emerald-700 underline">See the map</Link></>
            : <><span aria-hidden="true">🔒</span> <strong>{deck.name}:</strong> {text}{progress && <span className="whitespace-nowrap text-stone-600"> · {progress.now} of {progress.needed}</span>}</>}</li>
        ))}
      </ul>
    </section>
  );
}
