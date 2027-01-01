import { WATER } from './water';
import { FIELD_GOAL_LOSS, POND_GOAL_LOSS } from './chapters';
import { GROWN, LIGHT } from './land';
import { dangersOf } from './game';
import { countOf, isPlant, isOver, isWet, nameOf } from './ground';
import { LEFT_FIRST, setbackOf } from './trouble';
import type { Board, GameState } from './board';
import { chainGroups, listed } from './points';

/** What mattered most in a turn. The full list of a turn can be a dozen lines long. */
export interface Headline {
  icon: string;
  text: string;
  tone: 'bad' | 'warn' | 'good' | 'calm';
}

const MOST_HEADLINES = 3;
/** So few plants left that the next turn or two can end them */
const NEARLY_GONE = 3;

/** The few things worth knowing about a turn that just ended, most important first. */
export function headlinesOf(board: Board, before: GameState, after: GameState): Headline[] {
  const name = (id: string) => nameOf(board, id);
  const lost = after.lost.slice(before.lost.length);
  const chains = chainGroups(board, lost);
  const inChain = new Set(chains.flatMap(c => c.ids));
  const losses: Headline[] = [
    ...chains.map(c => c.text),
    ...lost.filter(l => !inChain.has(l.id)).map(l => `${name(l.id)} ${l.reason}`),
  ].map(text => ({ icon: '✖️', text, tone: 'bad' }));

  const arrived: Headline[] = [];
  const spread: Headline[] = [];
  const beaten: Headline[] = [];
  for (const { species: { id }, pest, targets } of board.invaders) {
    const [was, is] = [before.cover[id] ?? 0, after.cover[id] ?? 0];
    if (was === 0 && is > 0) {
      const atRisk = after.patch.filter(p => targets.includes(p)).map(name);
      const back = before.regrowing[id] ? 'grew back' : 'has invaded';
      arrived.push({ icon: pest ? '🐛' : '🌿', tone: 'warn', text: `${name(id)} ${back}${atRisk.length > 0 ? `. It ${pest ? 'kills' : 'smothers'} ${listed(atRisk)}` : ''}` });
    } else if (is > was) spread.push({ icon: pest ? '🐛' : '🌿', tone: 'warn', text: `${name(id)} spread` });
    else if (was > 0 && is === 0) beaten.push({ icon: '🎉', tone: 'good', text: `${name(id)} is gone` });
    else if (before.regrowing[id] && !after.regrowing[id] && is === 0) beaten.push({ icon: '🎉', tone: 'good', text: `Native plants keep ${name(id)} out now` });
  }

  const dangers = dangersOf(board, after);
  const nearlyGone: Headline[] = after.patch
    .filter(id => isPlant(board.speciesById.get(id)!) && dangers.has(id) && countOf(board, after, id) <= NEARLY_GONE && countOf(board, after, id) < countOf(board, before, id))
    .map(id => ({ icon: '⚠️', tone: 'warn', text: `Only ${countOf(board, after, id)} ${name(id)} left: ${dangers.get(id)!.text}` }));

  const came = after.patch.filter(id => !before.patch.includes(id)).map(name);
  const arrivals: Headline[] = came.length > 0 ? [{ icon: '🐾', tone: 'good', text: `${listed(came)} came` }] : [];
  const wish: Headline[] = after.wished || (after.long && after.long.wishes > before.long!.wishes) ? [{ icon: '✨', tone: 'good', text: board.dailyGoal ? 'Daily goal met' : 'Your wish came true' }] : [];
  const { setback, strikes } = setbackOf(board, before);
  const weathered: Headline[] = after.turn === strikes && !lost.some(l => l.reason === setback.took || l.reason.startsWith(LEFT_FIRST))
    ? [{ icon: setback.icon, tone: 'good', text: `${setback.name} came, and your patch held` }] : [];

  const thinner = after.patch.filter(id => isPlant(board.speciesById.get(id)!) && countOf(board, after, id) < countOf(board, before, id)).map(name);
  const thinned: Headline[] = thinner.length > 0 && nearlyGone.length === 0 ? [{ icon: '📉', tone: 'calm', text: `Fewer ${listed(thinner)} than before` }] : [];

  const stands: Headline[] = after.long?.chapter && isOver(after) && !isOver(before) ? [{ icon: '🌳', tone: 'good', text: `Chapter ${after.long.chapter} is complete` }]
    : [];
  const steps = (after.water ?? 0) - (before.water ?? 0);
  const water: Headline[] = steps !== 0 ? [{ icon: steps > 0 ? '🦫' : '💧', tone: 'warn', text: `${steps > 0 ? 'Your beavers raised the water' : 'The dam gave way'}. This is now a ${WATER[after.water!].name.toLowerCase()}` }]
    : isWet(after) && !isWet(before) ? [{ icon: '🦫', tone: 'warn', text: 'Beavers dammed the creek. The ground is getting wet' }]
    : isWet(before) && !isWet(after) ? [{ icon: '💧', tone: 'warn', text: 'The dam washed out. The ground is drying' }] : [];
  const closed: Headline[] = (after.woody ?? 0) > (before.woody ?? 0) ? [{ icon: GROWN[after.woody!].icon, tone: 'warn', text: `Shrubs and trees closed in: ${GROWN[after.woody!].name.toLowerCase()} now` }] : [];
  const light: Headline[] = after.light !== before.light ? [{ icon: LIGHT[after.light!].icon, tone: after.light! > before.light! ? 'good' : 'warn', text: `${after.light! > before.light! ? 'A dead tree let the light in' : 'The crowns closed over the gap'}: ${LIGHT[after.light!].name.toLowerCase()} now` }] : [];
  const landLoss: Headline[] = after.news.filter(text => text === POND_GOAL_LOSS || text === FIELD_GOAL_LOSS)
    .map(text => ({ icon: '⚠️', tone: 'bad', text }));
  const all = [...landLoss, ...stands, ...water, ...closed, ...light, ...losses, ...arrived, ...nearlyGone, ...wish, ...arrivals, ...weathered, ...beaten, ...spread, ...thinned];
  if (all.length === 0) {
    const grew = after.patch.filter(id => countOf(board, after, id) > countOf(board, before, id)).length;
    return [{ icon: '🌱', tone: 'calm', text: `A quiet turn${grew > 0 ? `: ${grew} species grew in number` : ''}` }];
  }
  // Good news is not crowded out by a third loss, which the title counts anyway
  const top = all.slice(0, MOST_HEADLINES);
  const good = all.find(h => h.tone === 'good');
  return good && !top.includes(good) ? [...top.slice(0, MOST_HEADLINES - 1), good] : top;
}
