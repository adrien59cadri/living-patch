import { play } from './game';
import { isOver, mostOf, nameOf } from './ground';
import { closesNext, hurtByMowing, leftAt, treeToCut } from './landSteps';
import { ROOM } from './numbers';
import { costOf, priceOf } from './prices';
import type { Board, GameState, Move } from './board';
import { CLOSES_EVERY, GAPS, GIRDLED_FALLS_AFTER, TREES_CUT, ladderOf } from './land';
import { fitAt, WATER, type Fit } from './water';
import type { Species } from '../types';

export function stepsOf(s: GameState) {
  if (s.dryCreek && s.water !== undefined) return { title: 'Water and banks', now: s.water, steps: WATER, fit: (sp: Species, n: number) => fitAt(sp, n, true) };
  const ladder = ladderOf(s);
  if (ladder) return ladder;
  if (s.water !== undefined) return { title: 'Water and banks', now: s.water, steps: WATER, fit: (sp: Species, n: number) => fitAt(sp, n, true) };
}

export function fitWords(b: Board, s: GameState, id: string) {
  const land = stepsOf(s);
  if (!land || (s.store && b.pondLife?.includes(id))) return;
  const sp = b.speciesById.get(id)!;
  const { steps, now } = land;
  const fits = steps.map((_, i) => land.fit(sp, i));
  const best = steps.filter((_, i) => fits[i] === 'full').map(step => step.name.toLowerCase());
  const nowName = steps[now].name.toLowerCase();
  const note = best.length === steps.length ? 'Suits every step.' : best.length
    ? 'Best in ' + best.join(' or ') + '. Now ' + nowName + '.' : 'No ideal step here. Now ' + nowName + '.';
  const away = !b.needs.has(id) && !s.patch.includes(id) ? costOf(b, s, id).away : 0;
  const room = mostOf(b, s, id);
  const cost = fits[now] === 'none' ? 'Cannot live here at this step.'
    : [room < ROOM && `Room for ${room} at most instead of ${ROOM}.`, away > 0 && `Planting costs ${away} extra effort.`].filter(Boolean).join(' ');
  return { ...land, fits, note, cost };
}

const rank = { none: 0, less: 1, full: 2 };
export function helpFor(b: Board, s: GameState, fits: Fit[], now: number) {
  if (isOver(s) || fits[now] === 'full') return;
  if (b.dryCreek) return 'Four beavers raise the water; without them it falls.';
  const lower = fits.some((fit, i) => i < now && rank[fit] > rank[fits[now]]);
  const job = (type: Move['type'], name: string) => {
    const price = priceOf(b, s, { type } as Move);
    return price === null ? undefined : name + ' · ' + price + ' effort';
  };
  if (s.woody !== undefined) return lower ? job('mow_part', 'Mow a third') : 'Let shrubs grow taller.';
  if (s.light !== undefined) return lower ? 'Let the crowns close.' : job('fell', 'Cut down a tree') ?? (s.opensAt ? 'Wait for the gap.' : 'Let trees grow before cutting.');
  if (!s.store) return lower ? job('drain', 'Let some water out') : job('dam', 'Build a dam');
  return lower ? job('drain', 'Let some water out') ?? 'Wait for water to drain.'
    : job('close', 'Close outlet') ?? job('mend', 'Mend the dam') ?? job('build', 'Build the dam higher') ?? 'Rain can refill the pond.';
}

// Compare the habitat itself. Other events, food and later player moves may change who survives.
function changes(b: Board, s: GameState, to: number) {
  const land = stepsOf(s)!;
  const gain: string[] = [], lose: string[] = [], leave: string[] = [], noFit: string[] = [];
  const leaving = s.water === undefined ? new Set(leftAt(b, s, to)) : null;
  for (const id of s.patch) {
    const sp = b.speciesById.get(id)!;
    const before = land.fit(sp, land.now), after = land.fit(sp, to);
    if (before === after) continue;
    (after === 'none' ? (!leaving || leaving.has(id) ? leave : noFit) : rank[after] > rank[before] ? gain : lose).push(nameOf(b, id));
  }
  return [gain.length && 'Better for ' + gain.join(', '), lose.length && 'Less room for ' + lose.join(', '),
    leave.length && 'Would leave ' + leave.join(', '), noFit.length && 'No longer fits ' + noFit.join(', ')].filter(Boolean).join('. ') || 'No resident changes fit';
}

export function nextStep(b: Board, s: GameState) {
  const land = stepsOf(s);
  if (!land || s.water !== undefined) return;
  const mowing = s.long?.hasMowing && (s.woody ?? 0) > 1;
  const close = closesNext(b, s);
  const opening = s.opensAt !== undefined && (close === null || s.opensAt <= close);
  const at = mowing ? s.turn + CLOSES_EVERY - s.turn % CLOSES_EVERY : opening ? s.opensAt : close;
  if (at == null) return;
  const to = land.now + (mowing || (s.light !== undefined && !opening) ? -1 : 1);
  return { name: land.steps[to].name, turns: at - s.turn, effects: changes(b, s, to) };
}

export function workPreview(b: Board, s: GameState, move: Move) {
  if (b.dryCreek || b.storyMeadow) return;
  if (!['mow', 'mow_part', 'girdle', 'fell'].includes(move.type)) return;
  const price = priceOf(b, s, move);
  if (price === null || isOver(s)) return;
  const after = play(b, { ...s, effort: Math.max(price, s.effort) }, move);
  const land = stepsOf(after)!;
  let to = land.now;
  const cut = move.type === 'girdle' || move.type === 'fell';
  if (move.type === 'girdle') {
    const close = closesNext(b, after);
    to = Math.min(GAPS, to + 1 - Number(close !== null && close < after.opensAt!));
  }
  const hurt = move.type === 'mow' ? hurtByMowing(b, s).map(id => nameOf(b, id)) : [];
  const result = land.steps[to].name + (move.type === 'girdle' ? ' in ' + GIRDLED_FALLS_AFTER + ' turns' : ' now');
  const detail = [changes(b, s, to), cut && `Takes ${TREES_CUT} ${nameOf(b, treeToCut(b, s)!)}`,
    hurt.length && 'Halves ' + hurt.join(', ')].filter(Boolean).join('. ');
  return { result, detail };
}
