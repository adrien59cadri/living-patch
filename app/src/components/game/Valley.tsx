import type { Board, GameState, Move } from '../../lib/board';
import { damBuilders } from '../../lib/ground';
import { resistance } from '../../lib/invaders';
import { BEAVERS_DAM, MIX_KINDS } from '../../lib/numbers';
import { canDo } from '../../lib/prices';
import { CLEAN_TURNS, PAYMENT, PAYMENTS, WEED_INTERVAL } from '../../lib/stepBack';
import { ACTION_STYLE } from './actionStyle';

export function Valley({ board, state, onMove }: { board: Board; state: GameState; onMove: (m: Move) => void }) {
  if (!board.valleyTrial || (state.long?.chapter ?? 0) <= 4) return null;
  const retreat = state.long?.retreat;
  const { strength, thriving, kinds, wet } = resistance(board, state);
  const paid = retreat?.paid ?? 0;
  const clean = retreat?.clean ?? 0;
  const weeds = board.invaders.some(i => !i.pest && state.cover[i.species.id] > 0);
  const beavers = damBuilders(board, state);
  return <section aria-label="The valley without us" className="mb-2 space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm">
    <h2 className="font-bold">The valley without us · {state.volunteers} volunteer {state.volunteers === 1 ? 'group' : 'groups'}</h2>
    {!retreat && <p>Keep one group to watch for returning weeds. Small restored patches still need follow-up. Once you step back, no more recruiting or free weeding. Pay once per turn. One group leaves at payments 3 and 6 until one remains.</p>}
    <p><strong>Weed resistance {strength * 25}%</strong> · Weeds try every {WEED_INTERVAL} turns after you step back.</p>
    <ul className="text-xs">
      <li>Cover · {thriving} thriving plant kinds (need 10)</li>
      <li>Variety · {kinds} plant kinds (need {MIX_KINDS})</li>
      <li>Wet margin · {wet} thriving wetland plant kinds (need 2 and marsh or pond). {beavers >= BEAVERS_DAM ? 'Beavers help hold the water.' : 'More beavers could help hold water.'}</li>
    </ul>
    {paid < PAYMENTS ? <>
      <p>{paid} of {PAYMENTS} payments · Then hold for {CLEAN_TURNS} turns without weeding, weeds left growing or species lost.</p>
      {!state.volunteers ? <p>Invite a monitoring group first.</p> :
        <button className={ACTION_STYLE + ' px-3 py-2'} disabled={!canDo(board, state, { type: 'stepBack' })} onClick={() => onMove({ type: 'stepBack' })}>
          {retreat?.paidAt === state.turn ? 'Paid this turn' : (paid ? 'Continue stepping back' : 'Step back') + ' · ' + PAYMENT + ' effort'}
        </button>}
    </> : clean >= CLEAN_TURNS ? <strong>🏆 A lighter touch · Ten clean turns with one group.</strong> :
      <p><strong>{clean}/{CLEAN_TURNS} clean turns.</strong> A loss, pulling weeds or leaving them growing resets the count.
        {weeds && ' Clear the weeds to start again.'}</p>}
  </section>;
}
