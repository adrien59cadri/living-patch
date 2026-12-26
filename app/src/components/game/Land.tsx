import { appetiteOf, canDo, dependOn, eatenNext, incomeOf, isExposed, lostNext, nameOf, nativesNeeded, plantsAtRisk, priceOf, setbackTakes, smotheredNext } from '../../lib/game';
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
  /** The plants it would take for good, whose loss may reach further */
  takes?: string[];
  /** Doing harm at the end of this turn */
  urgent?: boolean;
  /** What to do about it. Left out when there is nothing to do yet */
  action?: { label: string; move: Move };
}

function tilesFor(board: Board, state: GameState): Tile[] {
  const inTurns = (after: number) => (after - state.turn === 1 ? 'after this turn' : `in ${after - state.turn} turns`);
  const eaten = eatenNext(board, state);
  const going = lostNext(board, state);
  const lastOf = (ids: string[]) => ids.filter(id => going.includes(id));
  const tiles: Tile[] = [{
    key: 'deer',
    lesson: 'deer',
    icon: '🦌',
    title: `${state.herd} deer`,
    text: eaten.length > 0 ? `Will bite ${names(board, eaten)}`
      : appetiteOf(state.herd) > 0 ? 'Nothing here they can reach' : 'Too few to do harm yet',
    takes: lastOf(eaten),
    urgent: lastOf(eaten).length > 0,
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
      text: smothered.length > 0 ? `Weakens ${names(board, smothered)}` : 'Spreading, and costs you points',
      takes: lastOf(smothered),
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
    const risk = isExposed(board, state) ? setbackTakes(board, state) : [];
    const strong = plantsAtRisk(board, state.patch).length > 0;
    tiles.push({
      key: 'setback',
      lesson: setback.id,
      icon: setback.icon,
      title: `${setback.name} ${inTurns(board.setbackStrikes)}`,
      text: state.isProtected ? 'You are ready for it' : risk.length > 0 ? `At risk: ${names(board, risk)}` : strong ? 'Your plants are strong enough' : `It ${setback.does}`,
      takes: risk,
      action: setback.protect && !state.isProtected ? { label: setback.protect.label, move: { type: 'protect' } } : undefined,
    });
  }
  tiles.push({
    key: 'volunteers',
    lesson: 'volunteers',
    icon: '🙋',
    title: state.volunteers === 0 ? 'No volunteers yet' : `${state.volunteers} volunteer group${state.volunteers === 1 ? '' : 's'}`,
    text: `You gain ${incomeOf(board, state)} effort a turn`,
    action: priceOf(board, state, { type: 'volunteer' }) === null ? undefined : { label: 'Invite', move: { type: 'volunteer' } },
  });
  return tiles;
}

/** Everything that acts on the patch besides its species, each with a button to do something about it. */
export function Land({ board, state, onMove, only }: { board: Board; state: GameState; onMove: (move: Move) => void; only?: string[] }) {
  const tiles = tilesFor(board, state).filter(tile => !only || only.includes(tile.key));
  return (
    <section aria-label="Look after the land" className={`grid gap-1.5 ${tiles.length > 1 ? 'grid-cols-2' : ''}`}>
      {tiles.map(({ key, lesson, species, icon, title, text, takes = [], urgent, action }) => {
        const leaving = dependOn(board, state.patch, takes).length;
        // A setback already names what it would take
        const taken = key === 'setback' || takes.length === 0 ? null : `${names(board, takes)} would go`;
        const impact = [taken, leaving > 0 && `${leaving} animal${leaving === 1 ? '' : 's'} would lose ${leaving === 1 ? 'its' : 'their'} food`].filter(Boolean).join(', and ') || null;
        const look = `flex flex-col rounded-lg border px-2 py-1.5 text-left text-xs leading-4 ${urgent ? 'border-red-300 bg-red-50 text-red-900' : 'border-stone-200 bg-white text-stone-700'}`;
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
