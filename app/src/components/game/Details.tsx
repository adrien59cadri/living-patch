import { DRIVES_PEST_OUT, THRIVING_AT, birthsOf, blockerOf, countOf, dependOn, roomFor, isKeystone, linksOf, linksToBePillar, missingFor, nameOf, pestEatenBy, pestOf, unlockedBy, wouldBeHit } from '../../lib/game';
import { LearnMore } from './LearnMore';
import type { Board, GameState } from '../../lib/game';

/** How many there are, and where that is heading */
function Numbers({ board, state, id }: { board: Board; state: GameState; id: string }) {
  const births = birthsOf(board, state, id);
  return (
    <p>
      {countOf(board, state, id)} here, with {board.needs.has(id) ? 'food' : 'room'} for {roomFor(board, state, id)}.{' '}
      {births > 0 ? `${births} more next turn.` : births < 0 ? `${-births} fewer next turn: too little food.` : 'No more until there is more room.'}
      {board.needs.has(id) && ` Thriving from ${THRIVING_AT}.`}
    </p>
  );
}

/** Everything about the selected species, whether it is in the patch or on offer. */
export function Details({ board, state, id }: { board: Board; state: GameState; id: string }) {
  const links = linksOf(board, state.patch, id);
  const offered = !state.patch.includes(id);
  const lets = offered ? unlockedBy(board, state, id) : [];
  const blocker = blockerOf(board, state, id);
  const [threat, eats] = [pestOf(board, state, id), pestEatenBy(board, state, id)];
  const dependants = offered ? [] : dependOn(board, state.patch, [id]);
  const missing = offered ? missingFor(board, state, id) : [];
  return (
    <div className="space-y-1">
      {!offered && <Numbers board={board} state={state} id={id} />}
      {offered && blocker && <p>{blocker.pest ? `${nameOf(board, blocker.species.id)} is here, and would kill it.` : `Pull out ${nameOf(board, blocker.species.id)} first.`}</p>}
      {missing.map(need => (
        <p key={need.phrase}>
          {need.kind === 'food' ? 'Needs food: ' : "Can't live without "}
          {need.providers.map(p => nameOf(board, p)).join(' or ')}.
        </p>
      ))}
      {links.length > 0
        ? <ul>{links.map(l => <li key={l.from + l.to}>{nameOf(board, l.from)} {l.phrase} {nameOf(board, l.to)}.</li>)}</ul>
        : missing.length === 0 && <p>No links with your patch yet.</p>}
      {dependants.length > 0 && <p><strong>Without it, {dependants.length === 1 ? 'one species leaves' : `${dependants.length} species leave`}</strong>: {dependants.map(d => nameOf(board, d)).join(', ')}.</p>}
      {!offered && links.length >= linksToBePillar(board, id) && <p>A pillar of your patch, with {links.length} links. <LearnMore lesson="keystone" labelled /></p>}
      {isKeystone(board, id) && (offered || links.length < linksToBePillar(board, id)) && <p>Keystone species: {linksToBePillar(board, id)} links make it a pillar of your patch. <LearnMore lesson="keystone" labelled /></p>}
      {wouldBeHit(board, state, id) && <p>{board.setback.icon} {board.setback.risk}.</p>}
      {threat && !blocker && <p>🐛 {nameOf(board, threat.species.id)} is on its way, and kills this tree.</p>}
      {eats && <p>🐛 Eats {nameOf(board, eats.species.id)}. One animal that does keeps it from spreading, and {DRIVES_PEST_OUT} drive it out.</p>}
      {board.browsed.has(id) && !state.fenced.includes(id) && <p>🦌 Deer {board.browsed.get(id) ? 'like this plant best' : 'eat this plant'}.</p>}
      {state.fenced.includes(id) && <p>🛡️ Fenced, so deer can't reach it.</p>}
      {lets.length > 0 && <p>Lets in {lets.map(other => nameOf(board, other)).join(', ')}.</p>}
    </div>
  );
}
