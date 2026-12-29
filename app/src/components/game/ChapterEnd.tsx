import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import type { NextDoor } from '../../lib/patches';
import { Photo } from './Photo';
import { goalsNow } from '../../lib/chapters';
import { isFinished, nameOf } from '../../lib/ground';
import { chainSteps, linksOf, scoreOf } from '../../lib/score';
import type { Board, GameState } from '../../lib/board';
import { listed } from '../../lib/points';

interface Props {
  board: Board;
  state: GameState;
  /** True when the turn that ended the chapter was just played */
  justFinished: boolean;
  onGoOn: () => void;
  /** The places that this patch could help */
  connected?: string[];
  /** On the map: the way back, and what this patch could give next door */
  map?: { path: string; name: string; nextDoor: NextDoor[] };
}

/** The end of a chapter of a long game. The player can leave it at that, or go on. */
export function ChapterEnd({ board, state, justFinished, onGoOn, connected = [], map }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // The page scrolls to the top after each turn, where this is
    if (justFinished) heading.current?.focus({ preventScroll: true });
  }, [justFinished]);

  const { patch, long } = state;
  const animals = patch.filter(id => board.needs.has(id)).length;
  const { links } = scoreOf(board, patch, state);
  const longest = Math.max(...chainSteps(board, patch).values()) + 1;
  const mostLinked = patch.map(id => ({ id, links: linksOf(board, patch, id).length })).sort((a, b) => b.links - a.links).slice(0, 3).map(({ id }) => nameOf(board, id));
  const facts: [string, string | number][] = [
    ['Animals', animals],
    ['Plants', patch.length - animals],
    ['Links between them', links],
    ['Longest food chain', `${longest} species`],
    ['Wishes that came true', long!.wishes],
    ['Setbacks it withstood by itself', long!.weathered],
    ['Losses along the way', state.lost.length],
  ];
  const number = long!.chapter ?? 1;
  const chapter = board.chapters![number - 1];
  const next = board.chapters![number];
  // The last chapter with goals ends with a portrait of all that lives here
  const isLast = isFinished(state);
  const returned = [...new Set(state.lost.map(l => l.id))].filter(id => patch.includes(id));
  const cameBack = patch.filter(id => board.needs.has(id) && !board.start.includes(id));
  const waiting = map?.nextDoor.filter(d => !d.isBegun) ?? [];
  const portrait = isLast ? [...patch].sort((a, b) => Number(board.needs.has(b)) - Number(board.needs.has(a))) : [];
  return (
    <section aria-label="End of the chapter" className="space-y-3 rounded-xl border border-emerald-700 bg-white p-4 text-sm text-stone-800">
      <div className="text-center">
        <p aria-hidden="true" className="text-4xl">{chapter.icon}</p>
        <h2 ref={heading} tabIndex={-1} className="mt-1 text-2xl font-bold text-stone-900 outline-none">{`Chapter ${number} complete: ${chapter.name}`}</h2>
        {isLast && map && <p className="font-semibold text-emerald-800">✓ {map.name} is finished. It stays so on your map, whatever comes later.</p>}
        <p>{state.turn} turns ago there were {board.start.length} plants here. Now {patch.length} species live together.</p>
      </div>
      <div className="mx-auto max-w-sm">
        <p><strong>Why now?</strong> {isLast ? 'You stopped helping, and it went on without you. That is what restoring land is for.' : 'You met every goal of this chapter. Your game is not over.'}</p>
        <ul className="mt-1">
          {goalsNow(board, state).map(goal => <li key={goal.text}><span aria-hidden="true" className="text-emerald-700">☑</span> {goal.text}</li>)}
        </ul>
      </div>
      {isLast && (
        <div>
          <h3 className="mb-2 text-center font-semibold text-stone-900">All that lives here now</h3>
          <ul className="flex flex-wrap justify-center gap-1">
            {portrait.map(id => (
              <li key={id} title={nameOf(board, id)}>
                <Photo board={board} id={id} className="h-9 w-9 rounded-full text-lg" />
                <span className="sr-only">{nameOf(board, id)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {isLast && cameBack.length > 0 && (
        <p className="mx-auto max-w-sm"><strong>What came back:</strong> {cameBack.length} kinds of animals, such as {listed([...cameBack].sort((a, b) => linksOf(board, patch, b).length - linksOf(board, patch, a).length).slice(0, 4).map(id => nameOf(board, id)), Infinity)}.{returned.length > 0 && ` ${returned.length} ${returned.length === 1 ? 'species was lost once and is' : 'species were lost once and are'} here again.`}</p>
      )}
      <dl className="mx-auto max-w-sm">
        {facts.map(([what, value]) => (
          <div key={what} className="flex justify-between border-t border-stone-200 py-1 first:border-t-0">
            <dt>{what}</dt><dd className="font-semibold text-stone-900">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mx-auto max-w-sm"><strong>At the heart of it:</strong> {listed(mostLinked)}, with the most links of all.</p>
      <div className="mx-auto max-w-sm space-y-2 rounded-lg bg-emerald-50 p-3">
        <p>
          <strong>You can stop here, proud of it.</strong> Or go on with the same patch.{' '}
          {next.goals.length > 0 ? `Chapter ${number + 1} is called ${next.name}. ${next.job}` : 'That was the last chapter. The land is yours to shape, and wishes, invaders and setbacks keep coming.'}
        </p>
        {(next.brings.length > 0 || next.opens.length > 0) && (
          <p><strong>It opens up</strong> {listed([...(next.brings.length > 0 ? [`${next.brings.length} new species, such as ${nameOf(board, next.brings.find(id => board.needs.has(id)) ?? next.brings[0])}`] : []), ...next.opens], Infinity)}.</p>
        )}
        <button onClick={onGoOn} className="w-full rounded-lg bg-emerald-700 px-3 py-2.5 font-medium text-white hover:bg-emerald-800">{next.goals.length === 0 ? 'Go on with this patch' : `Go on to chapter ${number + 1}`}</button>
      </div>
      {isLast && map && (
        <section aria-label="Where next" className="mx-auto max-w-sm space-y-2 rounded-lg bg-stone-100 p-3">
          <h3 className="font-semibold text-stone-900">🤝 Who could use help from here</h3>
          {waiting.length > 0
            ? <><p>You have not begun here yet:</p><ul>{waiting.map(d => <li key={d.name}><strong>{d.name}:</strong> {d.kinds} {d.kinds === 1 ? 'kind' : 'kinds'} could come over{d.isOpen ? '' : ', once the place is open'}</li>)}</ul></>
            : <p>{map.nextDoor.length > 0 ? `A new game in ${listed(map.nextDoor.map(d => d.name), Infinity)} would get help from here.` : 'No place next door can take anything from here now.'}</p>}
          <Link to={map.path} className="block w-full rounded-lg border border-emerald-700 bg-white px-3 py-2.5 text-center font-medium text-emerald-800 hover:bg-emerald-50">Back to the map</Link>
        </section>
      )}
      {!(isLast && map) && connected.length > 0 && (
        <p className="mx-auto max-w-sm rounded-lg bg-stone-100 p-3">
          🤝 <strong>This patch can help another now.</strong> What thrives here can come over to a new game in {connected.join(' or ')}. Go on here first, and you can also collect seed for it. This patch stays as it is.
        </p>
      )}
      <p className="text-center text-xs text-stone-600">To play this patch again or get another one, use New game at the top.</p>
    </section>
  );
}
