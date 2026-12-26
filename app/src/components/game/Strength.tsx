import { GROWS_IN, MOST_STRENGTH, foodsOf, strengthOf, turnsToGrow, unmetNeeds } from '../../lib/game';
import type { Board, GameState } from '../../lib/game';

const NAMES = { plant: ['Just planted', 'Rooted', 'Mature'], animal: ['A few have arrived', 'Settled', 'Thriving'] };

export function Dots({ dots, className = '' }: { dots: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex gap-[2px] ${className}`}>
      {Array.from({ length: MOST_STRENGTH }, (_, i) => (
        <span key={i} className={`h-[7px] w-[7px] rounded-full border border-emerald-800 ${i < dots ? 'bg-emerald-700' : 'bg-white'}`} />
      ))}
    </span>
  );
}

/** How strong a species in the patch is, and what makes it stronger. */
export function Strength({ board, state, id }: { board: Board; state: GameState; id: string }) {
  const dots = strengthOf(state, id);
  // Fungi grow as plants do: they need nothing here
  const kind = board.needs.has(id) ? 'animal' : 'plant';
  const turns = turnsToGrow(state, id);
  const hungry = unmetNeeds(board, state.patch, id).length > 0;
  const next = dots >= MOST_STRENGTH ? null
    : hungry ? 'It loses a dot each turn until it has what it needs.'
      : kind === 'animal' && foodsOf(board, state.patch, id).length < 2 ? 'It grows stronger once it has a second food here.'
        : `${NAMES[kind][dots]} after ${turns} ${turns < GROWS_IN[dots - 1] ? 'more ' : ''}turn${turns === 1 ? '' : 's'} in peace.`;
  return (
    <p>
      <Dots dots={dots} className="mr-1.5 align-middle" /><strong>{NAMES[kind][dots - 1]}</strong><span className="sr-only">, strength {dots} of {MOST_STRENGTH}</span>. {next}
    </p>
  );
}
