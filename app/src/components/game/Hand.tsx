import { fitWords } from '../../lib/habitatSteps';
import { useEffect, useRef, useState } from 'react';
import { canMoreCome } from '../../lib/arrivals';
import { lossesNext, movesOnNext } from '../../lib/game';
import { DRY_BANK_TREES } from '../../lib/dryCreek';
import { groundNote, lacksBox, damBuilders, isThreatened, nameOf } from '../../lib/ground';
import { pestEatenBy } from '../../lib/invaders';
import { blockerOf, canLive, missingFor, settledBy, unlockedBy } from '../../lib/needs';
import { SWAP_COST, THREATENED_BONUS } from '../../lib/numbers';
import { isUnhunted } from '../../lib/population';
import { canAdd, canDo, costOf, incomeOf } from '../../lib/prices';
import { linkWords, isKeystone, linksOf } from '../../lib/score';
import { setbackOf, wouldBeHit } from '../../lib/trouble';
import { helpsGoal } from '../../lib/chapters';
import type { Board, GameState } from '../../lib/board';
import { couldCome, handOrder } from '../../lib/ahead';
import type { OneStep } from '../../lib/ahead';
import { ACTION_STYLE } from './actionStyle';
import { ADDS_A_TURN, addsLeft, growsFor, growsIn, waitsFor } from '../../lib/slow';
import { AheadPanel } from './Ahead';
import { Photo } from './Photo';
import { riskWords } from './riskWords';

/** The one thing to know before adding it. Its links are listed apart */
function shortReason(board: Board, state: GameState, id: string): string | null {
  const blocker = blockerOf(board, state, id);
  if (blocker?.pest) return `${nameOf(board, blocker.species.id)} would kill it`;
  if (blocker) return `Pull out ${nameOf(board, blocker.species.id)} first`;
  const [need] = missingFor(board, state, id);
  if (need) {
    const young = waitsFor(state, need.providers);
    if (young) return `In ${growsIn(state, young)} turn${growsIn(state, young) === 1 ? '' : 's'}, once ${nameOf(board, young)} is grown`;
    const [first, ...more] = need.providers;
    if (need.isHome && lacksBox(board, state, id)) return `Needs ${nameOf(board, first)} or a nest box`;
    return `Needs ${nameOf(board, first)}${more.length > 0 ? ` or ${more.length} other${more.length === 1 ? '' : 's'}` : ''}`;
  }
  const pest = pestEatenBy(board, state, id);
  if (pest) return `Eats ${nameOf(board, pest.species.id)}`;
  const [wild] = state.patch.filter(other => isUnhunted(board, state.patch, other) && board.hunters.get(other)!.includes(id));
  if (wild) return `Hunts ${nameOf(board, wild)}, which runs wild`;
  if (isUnhunted(board, [...state.patch, id], id)) return 'Nothing here hunts it yet';
  const [safe, ...others] = settledBy(board, state, id);
  if (safe) return `Settles ${nameOf(board, safe)}${others.length > 0 ? ` and ${others.length} more` : ''}, at risk now`;
  const lets = unlockedBy(board, state, id);
  if (lets.length > 0) return `Lets in ${nameOf(board, lets[0])}${lets.length > 1 ? ` and ${lets.length - 1} more` : ''}`;
  return linksOf(board, state.patch, id).length > 0 ? null : 'No links yet';
}

/** What links a card to the patch, in words. The first one, and the rest on request */
function CardLinks({ board, state, id }: { board: Board; state: GameState; id: string }) {
  const [open, setOpen] = useState(false);
  const links = linksOf(board, state.patch, id).sort((a, b) => Number(b.from === id) - Number(a.from === id));
  if (links.length === 0) return null;
  const rest = links.length - 1;
  return (
    <div className="mt-1 text-xs leading-4 text-stone-800">
      <ul className={open ? 'max-h-28 space-y-0.5 overflow-y-auto' : ''}>
        {(open ? links : links.slice(0, 1)).map(l => <li key={l.from + l.to}><span aria-hidden="true">🔗</span> {linkWords(board, l, id)}</li>)}
      </ul>
      {rest > 0 && (
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? `Show fewer links of ${nameOf(board, id)}` : `Show ${rest} more link${rest === 1 ? '' : 's'} of ${nameOf(board, id)}`}
          className="w-full py-1 text-left font-medium text-emerald-700 underline"
        >
          {open ? 'Show less' : `Show ${rest} more`}
        </button>
      )}
    </div>
  );
}

interface Props {
  board: Board;
  state: GameState;
  /** Opens the details, which is free */
  onRead: (id: string) => void;
  onAdd: (id: string) => void;
  /** Left out in the guided game when it is not time for them */
  onSwap?: () => void;
  onEnd?: () => void;
  /** Ends quiet turns in a row, until something happens. Only in a campaign so far */
  onWait?: () => void;
  /** Shows what could still come, and keeps a card that can't be added yet in view. Not in the guided game */
  planAhead?: boolean;
}

/** The species on offer. Stays at the bottom of the screen, and scrolls sideways. */
export function Hand({ board, state, onRead, onAdd, onSwap, onEnd, onWait, planAhead = false }: Props) {
  const [isAhead, setAhead] = useState(false);
  const [step, setStep] = useState<OneStep | null>(null);
  const ahead = planAhead ? couldCome(board, state) : null;
  const waiting = ahead ? ahead.ready + ahead.close.length + ahead.far.plants + ahead.far.hunters + ahead.far.animals : 0;
  // What was marked is forgotten once it can be added, or has left the pile
  const marked = isAhead ? ahead?.close.find(e => e.id === step?.id) : undefined;
  const opens = new Set(marked?.needs.flat());
  const cards = planAhead ? handOrder(board, state) : state.row;
  const list = useRef<HTMLUListElement>(null);
  // A marked card further along would be out of sight
  useEffect(() => {
    if (marked?.id) list.current?.querySelector('[data-opens]')?.scrollIntoView?.({ block: 'nearest', inline: 'start' });
  }, [marked?.id]);
  const losses = lossesNext(board, state);
  const losing = losses.length;
  const { setback } = setbackOf(board, state);
  const wish = state.long?.wish ?? board.wish;
  const leaving = onEnd ? movesOnNext(board, state) : null;
  return (
    <section
      aria-label="Choose one"
      className="-mx-4 border-t border-stone-300 bg-white px-4 py-2 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] [@media(min-height:700px)]:sticky [@media(min-height:700px)]:bottom-0 z-[8]"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="text-sm font-semibold text-stone-800">
          Effort <span className="text-lg leading-none text-emerald-800">{state.effort}</span>{' '}
          <span className="whitespace-nowrap font-normal text-stone-600">+{incomeOf(board, state)} a turn</span>
        </h2>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          {onSwap && <button
            onClick={onSwap}
            aria-label={`${state.row.length > 0 ? 'Swap all cards' : 'Look for other animals'} for ${SWAP_COST} effort`}
            disabled={!canDo(board, state, { type: 'swap' })}
            className={`${ACTION_STYLE} whitespace-nowrap px-3 py-1.5 text-sm`}
          >
            {state.row.length === 0 && board.animalsCome ? 'Other animals' : 'Swap all'} · {SWAP_COST}
          </button>}
          {onWait && <button onClick={onWait} disabled={losing > 0} aria-label="Wait: end up to 5 turns, until something happens" title="Ends up to 5 turns, until something happens" className={`${ACTION_STYLE} whitespace-nowrap px-3 py-1.5 text-sm`}>Wait ⏩</button>}
          {onEnd && <button onClick={onEnd} className="whitespace-nowrap rounded-lg bg-stone-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-stone-900">End turn</button>}
        </div>
      </div>
      {board.isSlow && <p className="mb-1 text-xs text-stone-600"><span aria-hidden="true">🐢 </span>{addsLeft(board, state) > 0 ? <>You can add <strong>{addsLeft(board, state)}</strong> more this turn</> : `You added ${ADDS_A_TURN} this turn. End the turn to add more`}</p>}
      {onEnd && losing > 0 && (
        <details className="text-xs text-red-800">
          <summary className="cursor-pointer py-1 font-semibold">⚠️ If you end the turn now, {losing === 1 ? '1 species goes' : `${losing} species go`}: why?</summary>
          <p>If nothing changes, this is what the story will say.{onWait && ' Wait stays off until nothing is about to go:'}</p>
          <ul aria-label="Goes next" className="max-h-28 space-y-1 overflow-y-auto pb-2">
            {losses.map(({ id, reason }) => <li key={id}><strong>{nameOf(board, id)}</strong> {reason}</li>)}
          </ul>
        </details>
      )}
      {ahead && waiting > 0 && (
        <>
          <button onClick={() => setAhead(!isAhead)} aria-expanded={isAhead} className="mb-1 py-1 text-xs font-medium text-emerald-700 underline">
            <span aria-hidden="true">{isAhead ? '▼' : '▲'} </span>What could come ({waiting})
          </button>
          {isAhead && <AheadPanel board={board} ahead={ahead} row={state.row} shown={marked?.id ?? null} onShow={setStep} onRead={onRead} />}
        </>
      )}
      {state.row.length === 0 && (
        <p className="py-2 text-sm text-stone-600">
          {!board.animalsCome ? 'Every species is in your patch. One that is lost is offered here again after the turn.'
            : canMoreCome(board, state) ? 'Every plant is in your patch, but more animals can still come. Look for others with the button above.'
            : 'Every plant is in your patch, and every animal that can live on them has come. Your patch is complete.'}
        </p>
      )}
      <ul ref={list} className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1">
        {cards.map(id => {
          const playable = canAdd(board, state, id);
          const cost = costOf(board, state, id).total;
          const isFull = !playable && addsLeft(board, state) === 0 && canLive(board, state, id);
          const needsOpening = board.dryCreek && DRY_BANK_TREES.includes(id) && !state.dryCreek?.slots.some(slot => slot && !slot.tree);
          const tooDear = !playable && !isFull && !needsOpening && canLive(board, state, id) && cost > state.effort;
          const name = nameOf(board, id);
          const fit = groundNote(board, state, id) && fitWords(board, state, id);
          return (
            <li
              key={id}
              data-opens={opens.has(id) || undefined}
              className={`flex w-[8.75rem] shrink-0 snap-start scroll-ml-4 flex-col rounded-lg border p-2 ${opens.has(id) ? 'border-emerald-600 ring-2 ring-inset ring-emerald-600' : 'border-stone-300'} ${playable ? 'bg-white' : 'bg-stone-100'}`}
            >
              {opens.has(id) && <p className="mb-1 text-xs font-semibold leading-4 text-emerald-800">Opens {nameOf(board, marked!.id)}</p>}
              <button onClick={() => onRead(id)} aria-haspopup="dialog" className="flex flex-col text-left">
                <span className="flex items-center gap-2">
                  <Photo board={board} id={id} className={`h-10 w-10 rounded-md text-xl ${playable ? '' : 'grayscale'}`} />
                  <span className="line-clamp-3 text-xs font-medium leading-4 text-stone-900">{name}</span>
                </span>
                {fit && <span className="relative mt-1 text-xs font-medium leading-4 text-amber-900">
                  <span aria-hidden="true">{groundNote(board, state, id)}. </span><span className="sr-only">{fit.note} </span><u>See steps</u>
                </span>}
                <span className={`mt-1 text-xs leading-4 text-stone-600 ${riskWords(board, state, id) ? 'line-clamp-5' : 'line-clamp-3'}`}>
                  {wish?.kind === 'bring' && wish.id === id && <span className="font-medium text-amber-800">✨ Your wish. </span>}
                  {board.stock?.includes(id) && <span className="font-medium text-emerald-800">🪴 From your nursery. </span>}
                  {board.isSlow && !board.needs.has(id) && <span className="font-medium text-emerald-800">🌱 Grown in {growsFor(board.speciesById.get(id)!)} turns. </span>}
                  {helpsGoal(board, state, id) && <span className="font-medium text-emerald-800">🎯 Counts for a goal. </span>}
                  {!!state.water && board.speciesById.get(id)!.builds_dams && damBuilders(board, state) === 0 && <span className="font-medium text-emerald-800">Looks after the dam. </span>}
                  {isKeystone(board, id) && <span className="font-medium text-emerald-800">Keystone. </span>}
                  {isThreatened(board.speciesById.get(id)!) && <span className="font-medium text-amber-800">Threatened +{THREATENED_BONUS}. </span>}
                  {!fit && groundNote(board, state, id) && <span className="font-medium text-amber-800">{state.light !== undefined ? '☀️' : state.woody === undefined ? '💧' : '🌾'} {groundNote(board, state, id)}. </span>}
                  {riskWords(board, state, id) && <span className="font-medium text-amber-800">⚠️ {riskWords(board, state, id)}. </span>}
                  {wouldBeHit(board, state, id) && <span className="font-medium text-amber-800">{setback.icon} {setback.risk}. </span>}
                  {board.browsed.get(id) && <span className="font-medium text-amber-800">🦌 Deer like it. </span>}
                  {shortReason(board, state, id)}
                </span>
              </button>
              {id === leaving && <p className="mt-1 text-xs leading-4 text-stone-600"><span aria-hidden="true">↻ </span>Goes at the end of the turn unless you add it</p>}
              <CardLinks board={board} state={state} id={id} />
              <button onClick={() => onRead(id)} aria-haspopup="dialog" aria-label={`Read more about ${name}`} className="mt-auto pt-1 text-left text-xs font-medium text-emerald-700 underline">Read more</button>
              <button
                onClick={() => onAdd(id)}
                disabled={!playable}
                aria-label={playable ? `Add ${name} for ${cost} effort` : needsOpening ? `Mow a third before adding ${name}` : isFull ? `${name} can be added next turn` : tooDear ? `${name} costs ${cost} effort, you have ${state.effort}` : `${name} can't be added yet`}
                className="mt-1.5 rounded-lg bg-emerald-700 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:bg-stone-200 disabled:text-stone-600"
              >
                {playable ? `Add · ${cost}` : needsOpening ? 'Mow a third first' : isFull ? 'Next turn' : tooDear ? `Costs ${cost}` : 'Not yet'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
