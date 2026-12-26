import {
  FENCE_COST, HERD_EATS, appetiteOf, dependOn, eatenNext, isExposed, isOver, isPlant, lossesIf, lossesNext, nameOf, plantsAtRisk, priceOf, smotheredNext, unmetNeeds,
} from './game';
import type { Board, GameState, Loss } from './game';
import type { LessonId } from './lessons';
import type { Species } from '../types';

/**
 * Why a species could go, in words: what takes it, when, why this one, and what would save it.
 * The rules themselves are in game.ts; this only explains them.
 */
export interface Risk {
  icon: string;
  /** It goes when this turn ends, unless something is done */
  now: boolean;
  why: string;
  /** What would save it, or make the loss smaller */
  save?: string;
  /** What is real behind it, and the species that is about */
  lesson?: LessonId;
  about?: Species;
}

const list = (names: string[], word = 'and') =>
  (names.length > 1 ? `${names.slice(0, -1).join(', ')} ${word} ${names[names.length - 1]}` : names[0] ?? '');
const namesOf = (board: Board, ids: string[], word?: string) => list(ids.map(id => nameOf(board, id)), word);
const inTurns = (turns: number) => (turns <= 1 ? 'when this turn ends' : `in ${turns} turns`);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** What an animal loses that makes it leave: "Black Willow is its only food here". */
function whyLeaves(board: Board, patch: string[], loss: Loss): string {
  const gone = loss.after ?? [];
  const need = (board.needs.get(loss.id) ?? []).find(n => {
    const here = n.providers.filter(p => patch.includes(p));
    return here.length === gone.length && here.every(p => gone.includes(p));
  });
  if (need?.kind === 'critical') return `it ${need.phrase} ${namesOf(board, gone)}`;
  return gone.length > 1 ? `${namesOf(board, gone)} are all it has to eat here` : `${namesOf(board, gone)} is its only food here`;
}

/** Other species that would keep this animal here if one of its sources goes. */
function otherSources(board: Board, patch: string[], id: string, gone: string[]): string | undefined {
  const need = (board.needs.get(id) ?? []).find(n => n.providers.some(p => gone.includes(p)));
  const others = need?.providers.filter(p => !patch.includes(p)).sort((a, b) => Number(!isPlant(board.speciesById.get(a)!)) - Number(!isPlant(board.speciesById.get(b)!))) ?? [];
  if (others.length === 0) return undefined;
  const more = others.length - 2;
  return `${need!.kind === 'food' ? 'It also eats' : 'It could also use'} ${more > 0 ? `${namesOf(board, others.slice(0, 2)).replace(' and ', ', ')} and ${plural(more, 'other')}` : namesOf(board, others)}. Add one, and it can stay.`;
}

function setbackRisk(board: Board, state: GameState, id: string): Risk {
  const { setback } = board;
  const when = inTurns(board.setbackStrikes - state.turn);
  const reliant = state.patch.filter(p => board.needs.get(p)?.some(n => n.providers.includes(id))).length;
  return {
    icon: setback.icon,
    now: board.setbackStrikes - state.turn <= 1,
    why: `${setback.name} ${when}: ${setback.why ?? `it kills the plant most animals rely on. Now that is this one, with ${plural(reliant, 'animal')}.`}`,
    save: setback.protect
      ? `${setback.protect.label} for ${priceOf(board, state, { type: 'protect' })}.`
      : 'Nothing stops it. Give those animals something else to live on, and they can stay.',
    lesson: setback.id,
  };
}

/** Every reason this species could go, the most pressing first. A card on offer is judged as if it were added now. */
export function risksOf(board: Board, now: GameState, id: string): Risk[] {
  if (isOver(now)) return [];
  const state = now.patch.includes(id) ? now : { ...now, patch: [...now.patch, id] };
  const { patch } = state;
  if (unmetNeeds(board, patch, id).length > 0) return [];
  const risks: Risk[] = [];

  for (const { by } of smotheredNext(board, state).filter(s => s.id === id)) {
    risks.push({
      icon: '🥀', now: true,
      why: `${nameOf(board, by.species.id)} will grow over it when this turn ends. It spreads every turn, and takes more plants each time.`,
      save: `Pull it out for ${priceOf(board, state, { type: 'pull', id: by.species.id })}.`,
      lesson: 'invasive', about: by.species,
    });
  }

  if (board.browsed.has(id) && !state.fenced.includes(id)) {
    const likes = board.browsed.get(id) ? 'one of the plants they like best' : 'a plant they eat';
    const appetite = appetiteOf(state.herd);
    const eaten = eatenNext(board, state).includes(id);
    risks.push({
      icon: '🦌', now: eaten,
      why: eaten
        ? `Deer will eat it when this turn ends. ${state.herd} deer eat ${plural(appetite, 'plant')} a turn, and this is ${likes}.`
        : appetite > 0 ? `This is ${likes}. This turn they eat ${namesOf(board, eatenNext(board, state))} first.`
          : `This is ${likes}. There are ${state.herd} now. From ${HERD_EATS[0]}, they eat a plant every turn.`,
      save: `Reduce the herd, or fence this plant for ${FENCE_COST}.`,
      lesson: 'deer',
    });
  }

  if (isExposed(board, state) && plantsAtRisk(board, patch).includes(id)) risks.push(setbackRisk(board, state, id));

  for (const { species, targets, arrives } of board.invaders) {
    if (arrives <= state.turn || !targets.includes(id)) continue;
    risks.push({
      icon: '🌿', now: false,
      why: `${nameOf(board, species.id)} arrives ${inTurns(arrives - state.turn)}, and this is a plant it grows over.`,
      save: 'Keep some effort to pull it out as soon as it comes.',
      lesson: 'invasive', about: species,
    });
  }

  // An animal goes when what it lives on goes
  const loss = lossesNext(board, state).find(l => l.id === id);
  if (loss?.after) {
    risks.push({
      icon: '⚠️', now: true,
      why: `It will leave: ${whyLeaves(board, patch, loss)}, and ${loss.after.length > 1 ? 'they go' : 'that goes'} this turn.`,
      save: `Save ${namesOf(board, loss.after)}. ${otherSources(board, patch, id, loss.after) ?? ''}`.trim(),
      lesson: 'foodweb',
    });
    return risks.sort((a, b) => Number(b.now) - Number(a.now));
  }

  const struck = isExposed(board, state) ? plantsAtRisk(board, patch) : [];
  const later = lossesIf(board, state, struck).find(l => l.id === id && l.after);
  if (later) {
    risks.push({
      icon: board.setback.icon, now: false,
      why: `${board.setback.name} ${inTurns(board.setbackStrikes - state.turn)} would make it leave: ${whyLeaves(board, patch, later)}, and ${later.after!.length > 1 ? 'they would go' : 'that would go'}.`,
      save: otherSources(board, patch, id, later.after!),
      lesson: 'foodweb',
    });
  } else {
    for (const need of board.needs.get(id) ?? []) {
      const here = need.providers.filter(p => patch.includes(p));
      if (here.length !== 1) continue;
      risks.push({
        icon: '🔗', now: false,
        why: need.kind === 'food' ? `${nameOf(board, here[0])} is its only food here. If that goes, it leaves.` : `It ${need.phrase} ${nameOf(board, here[0])}. If that goes, it leaves.`,
        save: otherSources(board, patch, id, here),
        lesson: 'foodweb',
      });
    }
  }
  return risks.sort((a, b) => Number(b.now) - Number(a.now));
}

/** What goes when this turn ends: each cause, and who leaves because of it. */
export function forecast(board: Board, state: GameState): { id: string; cause: string; leaves: { id: string; why: string }[] }[] {
  const losses = lossesNext(board, state);
  const direct = losses.filter(l => !l.after);
  const placed = new Set<string>();
  return direct.map(({ id }, i) => {
    const smother = smotheredNext(board, state).find(s => s.id === id);
    const cause = smother ? `${nameOf(board, smother.by.species.id)} will grow over ${nameOf(board, id)}`
      : eatenNext(board, state).includes(id) ? `Deer will eat ${nameOf(board, id)}`
        : `${board.setback.name} will take ${nameOf(board, id)}`;
    // An animal that needs several of them to go is told of with the last one
    const gone = direct.slice(0, i + 1).map(l => l.id);
    const leaves = losses.filter(l => l.after && !placed.has(l.id) && dependOn(board, state.patch, gone).includes(l.id));
    leaves.forEach(l => placed.add(l.id));
    return { id, cause, leaves: leaves.map(l => ({ id: l.id, why: whyLeaves(board, state.patch, l) })) };
  });
}
