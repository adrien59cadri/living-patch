import { BITE, appetiteOf, canDo, dependOn, diesNext, eatenNext, incomeOf, isExposed, nameOf, nativesNeeded, plantsAtRisk, priceOf, smotheredNext } from '../../lib/game';
import { ACTION_STYLE } from './actionStyle';
import { LearnMore } from './LearnMore';
import type { LessonId } from '../../lib/lessons';
import type { Species } from '../../types';
import type { Board, GameState, Move } from '../../lib/game';

const names = (board: Board, ids: string[]) =>
  (ids.length > 2 ? `${ids.slice(0, 2).map(id => nameOf(board, id)).join(', ')} and ${ids.length - 2} more` : ids.map(id => nameOf(board, id)).join(' and '));

interface Tile {
  key: string;
  /** What there is to learn about it, and the species it is about */
  lesson: LessonId;
  species?: Species;
  icon: string;
  title: string;
  text: string;
  /** The plants it would take, whose loss may reach further */
  takes?: string[];
  /** Doing harm at the end of this turn */
  urgent?: boolean;
  /** What to do about it. Left out when there is nothing to do yet */
  action?: { label: string; move: Move };
}

function tilesFor(board: Board, state: GameState): Tile[] {
  const inTurns = (after: number) => (after - state.turn === 1 ? 'after this turn' : `in ${after - state.turn} turns`);
  const eaten = eatenNext(board, state);
  const dies = diesNext(board, state);
  const tiles: Tile[] = [{
    key: 'deer',
    lesson: 'deer',
    icon: '🦌',
    title: `${state.herd} deer`,
    text: eaten.length > 0 ? `Will eat ${BITE} ${eaten.length > 1 ? 'each ' : ''}of ${names(board, eaten)}`
      : appetiteOf(state.herd) > 0 ? 'Nothing here they can reach' : 'Too few to do harm yet',
    takes: eaten.filter(id => dies.includes(id)),
    urgent: eaten.length > 0,
    action: { label: 'Reduce herd', move: { type: 'cull' } },
  }];

  const here = board.invaders.filter(i => state.cover[i.species.id] > 0);
  for (const { species } of here) {
    const smothered = smotheredNext(board, state).filter(s => s.by.species.id === species.id).map(s => s.id);
    tiles.push({
      key: species.id,
      lesson: 'invasive',
      species,
      icon: '🌿',
      title: nameOf(board, species.id),
      text: smothered.length > 0 ? `Will smother ${names(board, smothered)}` : 'Spreading, and costs you points',
      takes: smothered.filter(id => dies.includes(id)),
      urgent: true,
      action: { label: 'Pull out', move: { type: 'pull', id: species.id } },
    });
  }
  for (const [id, { back, planted }] of Object.entries(state.regrowing)) {
    const more = nativesNeeded(state.herd) - planted;
    tiles.push({
      key: id,
      lesson: 'invasive',
      species: board.speciesById.get(id) ?? board.invaders.find(i => i.species.id === id)?.species,
      icon: '🌱',
      title: `${nameOf(board, id)}: out`,
      text: more > 0 ? `Back ${inTurns(back)}. Add ${more} plant${more === 1 ? '' : 's'} to stop it` : 'Natives are taking its place',
    });
  }
  const coming = board.invaders.find(i => i.arrives > state.turn);
  if (coming && here.length === 0) {
    tiles.push({ key: coming.species.id, lesson: 'invasive', species: coming.species, icon: '🌿', title: nameOf(board, coming.species.id), text: `Invades ${inTurns(coming.arrives)}. Smothers ${names(board, coming.targets)}` });
  }

  const { setback } = board;
  if (state.turn < board.setbackStrikes) {
    const risk = isExposed(board, state) ? plantsAtRisk(board, state.patch) : [];
    tiles.push({
      key: 'setback',
      lesson: setback.id,
      icon: setback.icon,
      title: `${setback.name} ${inTurns(board.setbackStrikes)}`,
      text: state.isProtected ? 'You are ready for it' : risk.length > 0 ? `At risk: ${names(board, risk)}` : `It ${setback.does}`,
      takes: risk,
      action: setback.protect && !state.isProtected ? { label: setback.protect.label, move: { type: 'protect' } } : undefined,
    });
  }
  tiles.push({
    key: 'volunteers',
    lesson: 'volunteers',
    icon: '🙋',
    title: state.volunteers === 0 ? 'No volunteers yet' : `${state.volunteers} volunteer group${state.volunteers === 1 ? '' : 's'}`,
    text: `You gain ${incomeOf(state)} effort a turn`,
    action: priceOf(board, state, { type: 'volunteer' }) === null ? undefined : { label: 'Invite', move: { type: 'volunteer' } },
  });
  return tiles;
}

/** Everything that acts on the patch besides its species, each with a button to do something about it. */
export function Land({ board, state, onMove, only }: { board: Board; state: GameState; onMove: (move: Move) => void; only?: string[] }) {
  // What does harm now comes first, or it could be out of sight
  const tiles = tilesFor(board, state).filter(tile => !only || only.includes(tile.key)).sort((a, b) => Number(!!b.urgent) - Number(!!a.urgent));
  const single = tiles.length === 1;
  return (
    // A new turn starts the row over, so what is urgent is never swiped out of sight
    <section key={state.turn} aria-label="Look after the land" className={single ? 'grid' : '-mx-4 flex snap-x gap-1.5 overflow-x-auto px-4 pb-1'}>
      {tiles.map(({ key, lesson, species, icon, title, text, takes = [], urgent, action }) => {
        const leaving = dependOn(board, state.patch, takes).length;
        const impact = leaving > 0 ? `${leaving} animal${leaving === 1 ? '' : 's'} would leave with ${takes.length === 1 ? 'it' : 'them'}` : null;
        const look = `${single ? '' : 'w-[10.25rem] shrink-0 snap-start scroll-ml-4 sm:w-auto sm:flex-1'} flex flex-col rounded-lg border px-2 py-1.5 text-left text-xs leading-4 ${urgent ? 'border-red-300 bg-red-50 text-red-900' : 'border-stone-200 bg-white text-stone-700'}`;
        const words = (
          <>
            <span className="flex items-start justify-between gap-1">
              <span className="font-semibold"><span aria-hidden="true">{icon}</span> {title}</span>
              <LearnMore lesson={lesson} species={species} />
            </span>
            <span className="line-clamp-2">{text}</span>
            {impact && <span className="font-semibold text-red-800">{impact}</span>}
          </>
        );
        if (!action) return <div key={key} className={look}>{words}</div>;
        const price = priceOf(board, state, action.move) ?? 0;
        return (
          <div key={key} className={look}>
            {words}
            <div className="mt-auto pt-1.5">
              <button
                onClick={() => onMove(action.move)}
                disabled={!canDo(board, state, action.move)}
                aria-label={`${action.label} for ${price} effort. ${title}. ${text}${impact ? `. ${impact}` : ''}`}
                className={`${ACTION_STYLE} w-full py-2`}
              >
                {action.label} · {price}
              </button>
            </div>
          </div>
        );
      })}
    </section>
  );
}
