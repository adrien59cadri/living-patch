import { FLOOD_RULES } from '../../lib/rules';
import { HabitatSteps } from './HabitatSteps';
import { stepsOf } from '../../lib/habitatSteps';
import { groundNote, hasGround, lacksBox, countOf, nameOf } from '../../lib/ground';
import { pestEatenBy, pestOf } from '../../lib/invaders';
import { risksOf, blockerOf, dependOn, missingFor, settledBy, unlockedBy } from '../../lib/needs';
import { AT_RISK_ROOM, HOLES_HOLD, ROOM_TOO_WET, DRIVES_PEST_OUT, THRIVING_AT } from '../../lib/numbers';
import { huntersOf, isUnhunted, birthsOf, roomFor } from '../../lib/population';
import { isKeystone, linkSentence, linksOf, linksToBePillar } from '../../lib/score';
import { setbackOf, wouldBeHit } from '../../lib/trouble';
import { LearnMore } from './LearnMore';
import { RISK_MEANS, riskWords } from './riskWords';
import { growsIn } from '../../lib/slow';
import { feedsOnOffer, stepOf, youngWords } from '../../lib/settling';
import type { Board, GameState } from '../../lib/board';

/** How many there are, and where that is heading */
function Numbers({ board, state, id }: { board: Board; state: GameState; id: string }) {
  const births = birthsOf(board, state, id);
  const room = roomFor(board, state, id);
  const isAtRisk = risksOf(board, state, id).length > 0 && room === AT_RISK_ROOM;
  const young = growsIn(state, id);
  if (young > 0) return <p>🌱 {countOf(board, state, id)} here, still young. Grown in {young} turn{young === 1 ? '' : 's'}. Until then it doesn’t spread, and no animal comes for it.</p>;
  const isShortOfHoles = !isAtRisk && lacksBox(board, state, id) && room === HOLES_HOLD;
  return (
    <p>
      {countOf(board, state, id)} here{isUnhunted(board, state.patch, id) ? '' : `, with ${isAtRisk ? 'room, while at risk,' : isShortOfHoles ? 'holes to nest in' : board.needs.has(id) ? 'food' : 'room'} for ${room}`}.{' '}
      {births > 0 ? `${births} young next turn, before anything is eaten.` : births < 0 ? `${-births} fewer next turn: ${isAtRisk ? 'it is at risk' : 'too little food'}.` : isShortOfHoles ? 'No young without more holes, or nest boxes.' : 'No young until there is more room.'}
      {board.needs.has(id) && ` Thriving from ${THRIVING_AT}.`}
      {state.long?.boxes?.includes(id) && ' It has nest boxes.'}
    </p>
  );
}

/** Where animals come by themselves: how far this one is, and what would help it on */
function Steps({ board, state, id }: { board: Board; state: GameState; id: string }) {
  const step = stepOf(board, state, id);
  const done = { waiting: 0, ready: 1, here: 2, breeding: 3 }[step];
  const feeds = step === 'here' && birthsOf(board, state, id) <= 0 ? feedsOnOffer(board, state, id) : [];
  return (
    <div>
      <ol aria-label="Steps" className="flex flex-wrap gap-x-3">
        {['Home ready', 'Here', 'Raising young'].map((name, i) => (
          <li key={name} className={i < done ? 'font-medium text-emerald-800' : 'text-stone-600'}>
            <span role="img" aria-label={i < done ? 'Done:' : 'Not yet:'}>{i < done ? '☑' : '☐'}</span> {name}
          </li>
        ))}
      </ol>
      {step === 'here' && <p>{youngWords(board, state, id)}.{feeds.length > 0 && ` On offer now, and food for it: ${feeds.map(f => nameOf(board, f)).join(', ')}.`}</p>}
    </div>
  );
}

/** Everything about the selected species, whether it is in the patch or on offer. */
export function Details({ board, state, id }: { board: Board; state: GameState; id: string }) {
  const links = linksOf(board, state.patch, id);
  const offered = !state.patch.includes(id);
  const lets = offered ? unlockedBy(board, state, id) : [];
  const blocker = blockerOf(board, state, id);
  const { setback } = setbackOf(board, state);
  const wears = (board.eats.get(id) ?? []).filter(p => state.patch.includes(p));
  const [threat, eats] = [pestOf(board, state, id), pestEatenBy(board, state, id)];
  const dependants = offered ? [] : dependOn(board, state, [id]);
  const missing = offered ? missingFor(board, state, id) : [];
  return (
    <div className="space-y-1">
      <HabitatSteps board={board} state={state} id={id} />
      {board.animalsCome && board.needs.has(id) && <Steps board={board} state={state} id={id} />}
      {!offered && <Numbers board={board} state={state} id={id} />}
      {offered && blocker && <p>{blocker.pest ? `${nameOf(board, blocker.species.id)} is here, and would kill it.` : `Pull out ${nameOf(board, blocker.species.id)} first.`}</p>}
      {missing.map(need => (
        <p key={need.phrase}>
          {need.kind === 'food' ? 'Needs food: ' : "Can't live without "}
          {[...need.providers.map(p => nameOf(board, p)), ...(need.isHome && lacksBox(board, state, id) ? ['a nest box'] : [])].join(' or ')}.
        </p>
      ))}
      {links.length > 0
        ? <ul>{links.map(l => <li key={l.from + l.to}>{linkSentence(board, l)}.</li>)}</ul>
        : missing.length === 0 && <p>No links with your patch yet.</p>}
      {dependants.length > 0 && <p><strong>Without it, {dependants.length === 1 ? 'one species leaves' : `${dependants.length} species leave`}</strong>: {dependants.map(d => nameOf(board, d)).join(', ')}.</p>}
      {!offered && links.length >= linksToBePillar(board, id) && <p>A pillar of your patch, with {links.length} links. <LearnMore lesson="keystone" labelled /></p>}
      {isKeystone(board, id) && (offered || links.length < linksToBePillar(board, id)) && <p>Keystone species: {linksToBePillar(board, id)} links make it a pillar of your patch. <LearnMore lesson="keystone" labelled /></p>}
      {!stepsOf(state) && groundNote(board, state, id) && <p>{state.light !== undefined ? '☀️' : state.woody === undefined ? '💧' : '🌾'} {groundNote(board, state, id)}{hasGround(board, state, id) ? `, so there is room for ${ROOM_TOO_WET} at most` : ' to live here'}.</p>}
      {wouldBeHit(board, state, id) && <p>{setback.icon} {setback.id === 'flood' && (board.rules ?? 0) >= FLOOD_RULES ? 'A flood removes fresh plantings and takes half of established cover, rounded up' : setback.risk}.</p>}
      {riskWords(board, state, id) && <p>⚠️ {riskWords(board, state, id)}. {RISK_MEANS}</p>}
      {offered && settledBy(board, state, id).length > 0 && <p>Settles {settledBy(board, state, id).map(a => nameOf(board, a)).join(', ')}, at risk now.</p>}
      {wears.length > 0 && <p>Eats into the numbers of {wears.map(p => nameOf(board, p)).join(', ')}.</p>}
      {huntersOf(board, state.patch, id).length > 0 && <p>Kept in check by {huntersOf(board, state.patch, id).map(h => nameOf(board, h)).join(', ')}.</p>}
      {isUnhunted(board, offered ? [...state.patch, id] : state.patch, id) && (
        <p>🍽️ Nothing here hunts it, so it multiplies until it has stripped its plants. {board.hunters.get(id)!.slice(0, 4).map(h => nameOf(board, h)).join(' or ')} would keep it in check. <LearnMore lesson="runaway" labelled /></p>
      )}
      {threat && !blocker && <p>🐛 {nameOf(board, threat.species.id)} is on its way, and kills this tree.</p>}
      {eats && <p>🐛 Eats {nameOf(board, eats.species.id)}. {eats.pest!.onlySlowed ? 'Each kind that does slows it, but they can’t drive it out.' : `One animal that does keeps it from spreading, and ${DRIVES_PEST_OUT} drive it out.`}</p>}
      {board.browsed.has(id) && !state.fenced.includes(id) && <p>🦌 Deer {board.browsed.get(id) ? 'like this plant best' : 'eat this plant'}.</p>}
      {state.fenced.includes(id) && <p>🛡️ Fenced, so deer can't reach it.</p>}
      {lets.length > 0 && <p>Lets in {lets.map(other => nameOf(board, other)).join(', ')}.</p>}
    </div>
  );
}
