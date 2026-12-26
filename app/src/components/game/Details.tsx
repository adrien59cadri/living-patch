import { blockerOf, dependOn, isKeystone, linksOf, linksToBePillar, missingFor, nameOf, rootingFor, unlockedBy } from '../../lib/game';
import { LearnMore } from './LearnMore';
import { Risks } from './Risks';
import { Strength } from './Strength';
import type { Board, GameState } from '../../lib/game';

/** Everything about the selected species, whether it is in the patch or on offer. */
export function Details({ board, state, id }: { board: Board; state: GameState; id: string }) {
  const links = linksOf(board, state.patch, id);
  const offered = !state.patch.includes(id);
  const lets = offered ? unlockedBy(board, state, id) : [];
  const blocker = blockerOf(board, state, id);
  const dependants = offered ? [] : dependOn(board, state.patch, [id]);
  const missing = offered ? missingFor(board, state, id) : [];
  const [rooting] = offered ? rootingFor(board, state, id) : [];
  return (
    <div className="space-y-1">
      {!offered && <Strength board={board} state={state} id={id} />}
      {rooting && <p>{nameOf(board, rooting.id)} is here, but needs {rooting.turns} more turn{rooting.turns === 1 ? '' : 's'} in peace to root before it can feed a newcomer.</p>}
      {offered && blocker && <p>Pull out {nameOf(board, blocker.species.id)} first.</p>}
      {!rooting && missing.map(need => (
        <p key={need.phrase}>
          {need.kind === 'food' ? 'Needs food: ' : "Can't live without "}
          {need.providers.map(p => nameOf(board, p)).join(' or ')}.
        </p>
      ))}
      <Risks board={board} state={state} id={id} />
      {links.length > 0
        ? <ul>{links.map(l => <li key={l.from + l.to}>{nameOf(board, l.from)} {l.phrase} {nameOf(board, l.to)}.</li>)}</ul>
        : missing.length === 0 && <p>No links with your patch yet.</p>}
      {dependants.length > 0 && <p><strong>Without it, {dependants.length === 1 ? 'one species leaves' : `${dependants.length} species leave`}</strong>: {dependants.map(d => nameOf(board, d)).join(', ')}.</p>}
      {!offered && links.length >= linksToBePillar(board, id) && <p>A pillar of your patch, with {links.length} links. <LearnMore lesson="keystone" labelled /></p>}
      {isKeystone(board, id) && (offered || links.length < linksToBePillar(board, id)) && <p>Keystone species: {linksToBePillar(board, id)} links make it a pillar of your patch. <LearnMore lesson="keystone" labelled /></p>}
      {state.fenced.includes(id) && <p>🛡️ Fenced, so deer can't reach it.</p>}
      {lets.length > 0 && <p>{board.needs.has(id) ? 'Lets in' : 'Once rooted, lets in'} {lets.map(other => nameOf(board, other)).join(', ')}.</p>}
    </div>
  );
}
