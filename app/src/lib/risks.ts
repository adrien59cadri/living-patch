import {
  FENCE_COST, HERD_EATS, MOST_STRENGTH, appetiteOf, dependOn, eatenNext, feedersIn, hungryNext, isExposed, isOver, isPlant, lossesNext, nameOf, plantsAtRisk, priceOf, setbackTakes,
  smotheredNext, strengthOf, unmetNeeds,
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

/** The need that nothing meets once these are gone, and what met it here. */
function brokenNeed(board: Board, patch: string[], id: string, gone: string[]) {
  for (const need of board.needs.get(id) ?? []) {
    const here = need.providers.filter(p => patch.includes(p));
    if (here.length > 0 && here.every(p => gone.includes(p))) return { need, here };
  }
  return null;
}

/** What an animal loses: "Black Willow is its only food here". */
function whyLeaves(board: Board, state: GameState, id: string, gone: string[]): string {
  const broken = brokenNeed(board, state.patch, id, gone);
  if (!broken) {
    const missing = state.strength[id]?.missing ?? [];
    return missing.length > 0 ? `it has nothing left here since ${namesOf(board, missing)} went` : 'it has nothing left here';
  }
  if (broken.need.kind === 'critical') return `it ${broken.need.phrase} ${namesOf(board, broken.here)}`;
  return broken.here.length > 1 ? `${namesOf(board, broken.here)} are all it has to eat here` : `${namesOf(board, broken.here)} is its only food here`;
}

/** Other species that would keep this animal here if one of its sources goes. */
function otherSources(board: Board, patch: string[], id: string, gone: string[], add = 'Add one, and it can stay.'): string | undefined {
  const need = (board.needs.get(id) ?? []).find(n => n.providers.some(p => gone.includes(p)));
  const others = need?.providers.filter(p => !patch.includes(p)).sort((a, b) => Number(!isPlant(board.speciesById.get(a)!)) - Number(!isPlant(board.speciesById.get(b)!))) ?? [];
  if (others.length === 0) return undefined;
  const more = others.length - 2;
  return `${need!.kind === 'food' ? 'It also eats' : 'It could also use'} ${more > 0 ? `${namesOf(board, others.slice(0, 2)).replace(' and ', ', ')} and ${plural(more, 'other')}` : namesOf(board, others)}. ${add}`;
}

function setbackRisk(board: Board, state: GameState, id: string): Risk {
  const { setback } = board;
  const turns = board.setbackStrikes - state.turn;
  const dots = strengthOf(state, id);
  const fatal = setbackTakes(board, state).includes(id);
  const reliant = state.patch.filter(p => board.needs.get(p)?.some(n => n.providers.includes(id))).length;
  return {
    icon: setback.icon,
    now: fatal && turns <= 1,
    why: `${setback.name} ${inTurns(turns)}: ${setback.why ?? `it kills the plant most animals rely on, however strong. Now that is this one, with ${plural(reliant, 'animal')}.`}${setback.hits ? ` It has ${dots} now, so ${fatal ? 'it would go' : 'it would survive'}.` : ''}`,
    save: setback.protect
      ? `${fatal ? `Let it grow to ${MOST_STRENGTH} dots in time, or ${setback.protect.label[0].toLowerCase()}${setback.protect.label.slice(1)}` : setback.protect.label} for ${priceOf(board, state, { type: 'protect' })}.`
      : 'Nothing stops it. Give those animals something else to live on, and they can stay.',
    lesson: setback.id,
  };
}

/** Every reason this species could go, the most pressing first. A card on offer is judged as if it were added now. */
export function risksOf(board: Board, now: GameState, id: string): Risk[] {
  if (isOver(now)) return [];
  const here = now.patch.includes(id);
  if (!here && unmetNeeds(board, feedersIn(board, now), id).length > 0) return [];
  const state = here ? now : { ...now, patch: [...now.patch, id] };
  const { patch } = state;
  const losses = lossesNext(board, state);
  const going = losses.some(l => l.id === id);
  const dots = strengthOf(state, id);
  const costs = going ? 'That is its last dot of strength, so it goes.' : `It has ${dots} dots of strength, and loses one.`;
  const risks: Risk[] = [];

  for (const { by } of smotheredNext(board, state).filter(s => s.id === id)) {
    risks.push({
      icon: '🥀', now: going,
      why: `${nameOf(board, by.species.id)} grows over it when this turn ends. ${costs} It spreads every turn, and reaches more plants each time.`,
      save: `Pull it out for ${priceOf(board, state, { type: 'pull', id: by.species.id })}.`,
      lesson: 'invasive', about: by.species,
    });
  }

  if (board.browsed.has(id) && !state.fenced.includes(id)) {
    const likes = board.browsed.get(id) ? 'one of the plants they like best' : 'a plant they eat';
    const appetite = appetiteOf(state.herd);
    const eaten = eatenNext(board, state);
    const bitten = eaten.includes(id);
    risks.push({
      icon: '🦌', now: bitten && going,
      why: bitten
        ? `Deer bite it when this turn ends. ${costs} ${state.herd} deer go for ${plural(appetite, 'plant')} a turn, and this is ${likes}.`
        : appetite > 0 ? `This is ${likes}. This turn they go for ${namesOf(board, eaten)} first.`
          : `This is ${likes}. There are ${state.herd} deer now. From ${HERD_EATS[0]}, they bite a plant every turn.`,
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

  if (board.needs.has(id)) risks.push(...foodRisks(board, state, id, losses));
  return risks.sort((a, b) => Number(b.now) - Number(a.now));
}

/** An animal goes when what it lives on is gone for as many turns as it has dots. */
function foodRisks(board: Board, state: GameState, id: string, losses: Loss[]): Risk[] {
  const { patch } = state;
  const dots = strengthOf(state, id);
  const goneNow = losses.map(l => l.id);
  const hungry = unmetNeeds(board, patch, id).length > 0;
  const hungryNow = hungry || hungryNext(board, state).includes(id);
  if (goneNow.includes(id) || hungryNow) {
    const going = goneNow.includes(id);
    const broken = brokenNeed(board, patch, id, goneNow);
    const sources = broken?.here ?? state.strength[id]?.missing ?? [];
    return [{
      icon: going ? '⚠️' : '🍽️', now: going,
      why: `${going ? 'It will leave' : 'It is about to weaken'}: ${whyLeaves(board, state, id, goneNow)}${broken ? `, and ${broken.here.length > 1 ? 'they go' : 'that goes'} this turn` : ''}. ${
        going ? 'It has one dot of strength, so it can\'t wait.' : `It loses a dot a turn, so it can hold out for ${plural(dots - 1, 'turn')} more.`}`,
      save: [broken && `Save ${namesOf(board, broken.here)}.`, otherSources(board, patch, id, sources)].filter(Boolean).join(' ') || undefined,
      lesson: 'foodweb',
    }];
  }

  const struck = isExposed(board, state) ? setbackTakes(board, state) : [];
  const chain = [...struck, ...dependOn(board, patch, struck)];
  const later = chain.includes(id) ? brokenNeed(board, patch, id, chain.filter(c => c !== id)) : null;
  if (later) {
    return [{
      icon: board.setback.icon, now: false,
      why: `${board.setback.name} ${inTurns(board.setbackStrikes - state.turn)} would leave it without food or shelter: ${whyLeaves(board, state, id, chain)}, and ${later.here.length > 1 ? 'they would go' : 'that would go'}.`,
      save: otherSources(board, patch, id, later.here),
      lesson: 'foodweb',
    }];
  }
  return (board.needs.get(id) ?? []).flatMap((need): Risk[] => {
    const sources = need.providers.filter(p => patch.includes(p));
    if (sources.length !== 1) return [];
    return [{
      icon: '🔗', now: false,
      why: `${need.kind === 'food' ? `${nameOf(board, sources[0])} is its only food here` : `It ${need.phrase} ${nameOf(board, sources[0])}`}. Without that it weakens every turn, then leaves.`,
      save: otherSources(board, patch, id, sources, need.kind === 'food' ? 'A second food makes it safer, and lets it grow stronger.' : 'A second one makes it safer.'),
      lesson: 'foodweb',
    }];
  });
}

/** What goes when this turn ends: each cause, and who leaves because of it. Then who goes hungry. */
export function forecast(board: Board, state: GameState): { goes: { id: string; cause: string; leaves: { id: string; why: string }[] }[]; hungry: { id: string; why: string }[] } {
  const losses = lossesNext(board, state);
  const gone = losses.map(l => l.id);
  const direct = losses.filter(l => !l.after);
  const placed = new Set<string>();
  const goes = direct.map(({ id }, i) => {
    const smother = smotheredNext(board, state).find(s => s.id === id);
    const cause = smother ? `${nameOf(board, smother.by.species.id)} will grow over ${nameOf(board, id)}`
      : eatenNext(board, state).includes(id) ? `Deer will eat ${nameOf(board, id)}`
        : `${board.setback.name} will take ${nameOf(board, id)}`;
    // An animal that needs several of them to go is told of with the last one
    const reach = dependOn(board, state.patch, direct.slice(0, i + 1).map(l => l.id));
    const leaves = losses.filter(l => l.after && !placed.has(l.id) && unmetNeeds(board, state.patch, l.id).length === 0 && reach.includes(l.id));
    leaves.forEach(l => placed.add(l.id));
    return { id, cause, leaves: leaves.map(l => ({ id: l.id, why: whyLeaves(board, state, l.id, gone) })) };
  });
  // Hungry since an earlier turn, or because of one that is
  const starved = losses.filter(l => l.after && !placed.has(l.id))
    .map(l => ({ id: l.id, cause: `${nameOf(board, l.id)} will leave: ${whyLeaves(board, state, l.id, gone)}`, leaves: [] }));
  return { goes: [...goes, ...starved], hungry: hungryNext(board, state).map(id => ({ id, why: whyLeaves(board, state, id, gone) })) };
}
