import { COMES_AT, COMES_AT_AWAY, COME_AT_ONCE, lackOf, nameOf, nearbyOf } from '../../lib/game';
import type { Board, GameState } from '../../lib/game';
import { Photo } from './Photo';
import { TightName } from './TightName';

/** What an animal is still waiting for, in a few words */
function lackWords(board: Board, state: GameState, id: string): string | null {
  const lack = lackOf(board, state, id);
  if (!lack) return null;
  if (lack.kind === 'invader') return `Kept out by ${nameOf(board, lack.id)}`;
  if (lack.kind === 'ground') return 'Needs more water';
  if (lack.kind === 'food') return `More food: ${lack.have} of ${lack.takes}`;
  const [first, ...more] = lack.need.providers;
  return `Needs ${nameOf(board, first)}${more.length > 0 ? ` or ${more.length} other${more.length === 1 ? '' : 's'}` : ''}`;
}

/** The animals that could come next, and the one thing each still lacks. Grey until it is ready to come */
export function Nearby({ board, state, onRead }: { board: Board; state: GameState; onRead: (id: string) => void }) {
  const near = nearbyOf(board, state).map(id => ({ id, lack: lackWords(board, state, id) }));
  const wish = state.long?.wish;
  if (near.length === 0) return null;
  const ready = near.filter(n => !n.lack).map(n => n.id);
  return (
    <section aria-label="Nearby" className="rounded-lg border border-stone-200 bg-white p-2">
      <h2 className="mb-1 text-sm font-semibold text-stone-800">Nearby <span className="font-normal text-stone-600">· {ready.length > 0 ? 'coming when you end the turn' : 'plant what they need'}</span></h2>
      <ul className="grid grid-cols-4 gap-1">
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
      </ul>
      <details className="mt-1 text-xs text-stone-600">
        <summary className="cursor-pointer">How animals come</summary>
        <p className="mt-1">Up to {COME_AT_ONCE} come at the end of a turn, when what they need is here and there are {COMES_AT} or more of all they can eat, or {COMES_AT_AWAY} for an animal of other land. Swapping all cards also brings other animals near.</p>
      </details>
    </section>
  );
}
