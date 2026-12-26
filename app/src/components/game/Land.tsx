import { appetiteOf, canDo, eatenNext, incomeOf, isExposed, nameOf, plantsAtRisk, priceOf, smotheredNext } from '../../lib/game';
import type { Board, GameState, Move } from '../../lib/game';

const names = (board: Board, ids: string[]) =>
  (ids.length > 2 ? `${ids.slice(0, 2).map(id => nameOf(board, id)).join(', ')} and ${ids.length - 2} more` : ids.map(id => nameOf(board, id)).join(' and '));

interface Tile {
  key: string;
  icon: string;
  title: string;
  text: string;
  /** Doing harm at the end of this turn */
  urgent?: boolean;
  /** What to do about it. Left out when there is nothing to do yet */
  action?: { label: string; move: Move };
}

function tilesFor(board: Board, state: GameState): Tile[] {
  const inTurns = (after: number) => (after - state.turn === 1 ? 'after this turn' : `in ${after - state.turn} turns`);
  const eaten = eatenNext(board, state);
  const tiles: Tile[] = [{
    key: 'deer',
    icon: '🦌',
    title: `${state.herd} deer`,
    text: eaten.length > 0 ? `Will eat ${names(board, eaten)}`
      : appetiteOf(state.herd) > 0 ? 'Nothing here they can reach' : 'Too few to do harm yet',
    urgent: eaten.length > 0,
    action: { label: 'Reduce herd', move: { type: 'cull' } },
  }];

  const here = board.invaders.filter(i => state.cover[i.species.id] > 0);
  for (const { species } of here) {
    const smothered = smotheredNext(board, state).filter(s => s.by.species.id === species.id).map(s => s.id);
    tiles.push({
      key: species.id,
      icon: '🌿',
      title: nameOf(board, species.id),
      text: smothered.length > 0 ? `Will smother ${names(board, smothered)}` : 'Spreading, and costs you points',
      urgent: true,
      action: { label: 'Pull out', move: { type: 'pull', id: species.id } },
    });
  }
  const coming = board.invaders.find(i => i.arrives > state.turn);
  if (coming && here.length === 0) {
    tiles.push({ key: coming.species.id, icon: '🌿', title: nameOf(board, coming.species.id), text: `Invades ${inTurns(coming.arrives)}. Smothers ${names(board, coming.targets)}` });
  }

  const { setback } = board;
  if (state.turn < board.setbackStrikes) {
    const risk = isExposed(board, state) ? plantsAtRisk(board, state.patch) : [];
    tiles.push({
      key: 'setback',
      icon: setback.icon,
      title: `${setback.name} ${inTurns(board.setbackStrikes)}`,
      text: state.isProtected ? 'You are ready for it' : risk.length > 0 ? `At risk: ${names(board, risk)}` : `It ${setback.does}`,
      action: setback.protect && !state.isProtected ? { label: setback.protect.label, move: { type: 'protect' } } : undefined,
    });
  }
  tiles.push({
    key: 'volunteers',
    icon: '🙋',
    title: state.volunteers === 0 ? 'No volunteers yet' : `${state.volunteers} volunteer group${state.volunteers === 1 ? '' : 's'}`,
    text: `You gain ${incomeOf(state)} effort a turn`,
    action: priceOf(board, state, { type: 'volunteer' }) === null ? undefined : { label: 'Invite', move: { type: 'volunteer' } },
  });
  return tiles;
}

/** Everything that acts on the patch besides its species. Tap one to do something about it. */
export function Land({ board, state, onMove, only }: { board: Board; state: GameState; onMove: (move: Move) => void; only?: string[] }) {
  const tiles = tilesFor(board, state).filter(tile => !only || only.includes(tile.key));
  return (
    <section aria-label="Look after the land" className={`grid gap-1.5 ${tiles.length > 1 ? 'grid-cols-2' : ''}`}>
      {tiles.map(({ key, icon, title, text, urgent, action }) => {
        const look = `flex flex-col rounded-lg border px-2 py-1.5 text-left text-xs leading-4 ${urgent ? 'border-red-300 bg-red-50 text-red-900' : 'border-stone-200 bg-white text-stone-700'}`;
        const words = (
          <>
            <span className="font-semibold"><span aria-hidden="true">{icon}</span> {title}</span>
            <span className="line-clamp-2">{text}</span>
          </>
        );
        if (!action) return <p key={key} className={look}>{words}</p>;
        const price = priceOf(board, state, action.move) ?? 0;
        const enabled = canDo(board, state, action.move);
        return (
          <button
            key={key}
            onClick={() => onMove(action.move)}
            disabled={!enabled}
            aria-label={`${action.label} for ${price} effort. ${title}. ${text}`}
            className={`${look} ${enabled ? 'hover:border-emerald-600' : ''}`}
          >
            {words}
            <span className={`mt-auto pt-0.5 font-semibold ${enabled ? 'text-emerald-700 underline' : 'text-stone-600'}`}>{action.label} · {price}</span>
          </button>
        );
      })}
    </section>
  );
}
