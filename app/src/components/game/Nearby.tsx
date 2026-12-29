import { comersOf, fromWhere, neighborOf } from '../../lib/arrivals';
import { nameOf } from '../../lib/ground';
import { nearbyOf } from '../../lib/needs';
import { COMES_AT, COMES_AT_AWAY, COME_AT_ONCE, FOOD_EACH, NEW_ANIMALS } from '../../lib/numbers';
import type { Board, GameState } from '../../lib/board';
import { lackWords } from './lackWords';
import { Photo } from './Photo';
import { TightName } from './TightName';

/** How many of those from next door are shown at a time */
const TRAVELERS = 4;

/** The animals that could come next, and the one thing each still lacks. Grey until it is ready to come */
export function Nearby({ board, state, onRead }: { board: Board; state: GameState; onRead: (id: string) => void }) {
  const near = nearbyOf(board, state).map(id => ({ id, lack: lackWords(board, state, id) }));
  const wish = state.long?.wish;
  // From the player's other patches, the streams they opened, and what lives next door anyway
  const { ready: arriving, waiting } = comersOf(board, state);
  // Those the player opened a stream for come first among them
  const isBrought = (id: string) => !!board.help?.brought?.includes(id);
  const travelers = [...arriving, ...[...waiting].sort((a, b) => Number(isBrought(b)) - Number(isBrought(a)))];
  if (near.length + travelers.length === 0) return null;
  const ready = near.filter(n => !n.lack).map(n => n.id);
  return (
    <section aria-label="Nearby" className="rounded-lg border border-stone-200 bg-white p-2">
      <h2 className="mb-1 text-sm font-semibold text-stone-800">Nearby <span className="font-normal text-stone-600">· {ready.length > 0 ? 'coming when you end the turn' : 'plant what they need'}</span></h2>
      {near.length > 0 && <ul className="grid grid-cols-4 gap-1">
        {near.map(({ id, lack }) => {
          const waits = !lack && ready.indexOf(id) >= COME_AT_ONCE;
          return (
            <li key={id}>
              <button
                onClick={() => onRead(id)}
                aria-haspopup="dialog"
                className={`flex h-full w-full flex-col items-center rounded-lg border p-1 text-center text-xs leading-4 ${lack ? 'border-stone-200' : 'border-emerald-600 bg-emerald-50'}`}
              >
                <Photo board={board} id={id} className={`h-11 w-11 rounded-full text-xl ${lack ? 'opacity-60 grayscale' : ''}`} />
                <span className="mt-1 max-w-full font-medium text-stone-900 [overflow-wrap:anywhere]">{wish?.kind === 'bring' && wish.id === id && <span role="img" aria-label="Your wish">✨ </span>}<TightName name={nameOf(board, id)} /></span>
                <span className={lack ? 'line-clamp-3 text-stone-600 [overflow-wrap:anywhere]' : 'font-medium text-emerald-800'}>{lack ?? (waits ? 'Next' : 'Coming')}</span>
              </button>
            </li>
          );
        })}
      </ul>}
      {travelers.length > 0 && (
        <>
          <h3 className="mb-1 mt-2 text-xs font-semibold text-stone-800">From next door <span className="font-normal text-stone-600">· one comes each turn{travelers.length > TRAVELERS ? `, ${travelers.length - TRAVELERS} more after these` : ''}</span></h3>
          <ul className="grid grid-cols-4 gap-1">
            {travelers.slice(0, TRAVELERS).map(id => {
              const lack = waiting.includes(id) ? lackWords(board, state, id) : null;
              return (
                <li key={id}>
                  <button
                    onClick={() => onRead(id)}
                    aria-haspopup="dialog"
                    className={`flex h-full w-full flex-col items-center rounded-lg border p-1 text-center text-xs leading-4 ${lack ? 'border-stone-200' : 'border-sky-600 bg-sky-50'}`}
                  >
                    <Photo board={board} id={id} className={`h-11 w-11 rounded-full text-xl ${lack ? 'opacity-60 grayscale' : ''}`} />
                    <span className="mt-1 max-w-full font-medium text-stone-900 [overflow-wrap:anywhere]"><TightName name={nameOf(board, id)} /></span>
                    <span role="img" aria-label={`from ${fromWhere(board, id)}`}>{neighborOf(board, id)!.icon}</span>
                    <span className={lack ? 'line-clamp-3 text-stone-600 [overflow-wrap:anywhere]' : 'font-medium text-sky-800'}>{lack ?? (id === arriving[0] ? 'Coming' : 'Next')}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-1 text-xs text-stone-600">{[...new Set(travelers.map(id => `${neighborOf(board, id)!.icon} from ${fromWhere(board, id)}`))].join(' · ')}</p>
        </>
      )}
      <details className="mt-1 text-xs text-stone-600">
        <summary className="cursor-pointer">How animals come</summary>
        <p className="mt-1">Up to {COME_AT_ONCE} come at the end of a turn, when what they need is here and there are {COMES_AT} or more of all they can eat, or {COMES_AT_AWAY} for an animal of other land. They need food for {(NEW_ANIMALS + 1) * FOOD_EACH} to raise young. Swapping all cards also brings other animals near.</p>
      </details>
    </section>
  );
}
