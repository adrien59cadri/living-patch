import type { Board, GameState } from './board';
import { isPlant, plantKinds } from './ground';

export type DailyGoal = 'deer' | 'weeds' | 'bare';

/** Keep plain dates for ordinary games and old replays. A goal travels with the seed. */
export function scheduledDay(day: string, place: string) {
  const n = Date.parse(day) / 86_400_000;
  if (!Number.isInteger(n) || n % 2 !== 0) return day;
  const goals = place === 'pennypack' ? ['deer', 'weeds'] : ['deer', 'weeds', 'bare'];
  return day + '~' + goals[n / 2 % goals.length];
}

export function goalBoard(board: Board, seed: string): Board {
  const kind = /^\d{4}-\d{2}-\d{2}~(deer|weeds|bare)(?:@|$)/.exec(seed)?.[1];
  if (kind !== 'deer' && kind !== 'weeds' && kind !== 'bare') return board;
  const plants = board.start.filter(id => isPlant(board.speciesById.get(id)!));
  const daily = { ...board, wish: null, dailyGoal: kind as DailyGoal };
  if (kind === 'bare') return { ...daily, start: plants.slice(0, 1) };
  if (kind === 'deer') return { ...daily, herd: 4, start: board.start.filter(id => id !== plants.at(-1)) };
  const weeds = board.invaders.filter(i => !i.pest);
  return { ...daily, startCover: Object.fromEntries(weeds.map(i => [i.species.id, 2])) };
}

export function dailyProgress(board: Board, state: GameState) {
  switch (board.dailyGoal) {
    case 'deer': {
      const plants = plantKinds(board, state.patch);
      return { text: 'At most 2 deer and 10 plant kinds or more', progress: `${state.herd} deer · ${plants}/10 plants`, met: state.herd <= 2 && plants >= 10 };
    }
    case 'weeds': {
      const weeds = board.invaders.filter(i => !i.pest && state.cover[i.species.id] > 0).length;
      const animals = state.patch.filter(id => board.needs.has(id)).length;
      return { text: 'Clear the weeds and keep 8 animal kinds', progress: `${weeds} weeds · ${animals}/8 animals`, met: !weeds && animals >= 8 };
    }
    case 'bare': {
      const quiet = Math.min(4, state.turn - (state.lastDailyLoss ?? 0));
      return { text: 'Keep 20 species and lose none in the last 4 turns', progress: `${state.patch.length}/20 species · ${quiet}/4 turns`, met: state.patch.length >= 20 && quiet === 4 };
    }
    default: return null;
  }
}
