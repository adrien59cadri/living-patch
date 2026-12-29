import type { Species } from '../types';
import type { Board, GameState } from './board';

/*
 * A slower pace for long games, being tried out (Settings, betaSlow). Few species are added each turn, so that each
 * one is a choice, and plants take time to grow before anything can live on them. The numbers are game rules.
 * The pace is part of the seed ("slow-abc12"), so whatever keeps or copies a game keeps it too.
 */
export const SLOW_SEED = 'slow-';
export const isSlowSeed = (seed: string) => seed.startsWith(SLOW_SEED);

/** The most species that can be added in one turn */
export const ADDS_A_TURN = 2;
/** The turns a plant needs until animals can live on it */
export const GROWS_TREE = 5;
export const GROWS_SHRUB = 3;
export const GROWS_OTHER = 2;
/** Less is planted in a turn, so deer take longer to breed too, or they eat most of it. At 3 a bot lost as many species as at the usual pace */
export const SLOW_DEER = 3;
export const growsFor = ({ form }: Species): number => (form === 'tree' ? GROWS_TREE : form === 'shrub' || form === 'vine' ? GROWS_SHRUB : GROWS_OTHER);

export const addsLeft = (board: Pick<Board, 'isSlow'>, state: Pick<GameState, 'long'>): number => (board.isSlow ? Math.max(0, ADDS_A_TURN - (state.long?.added ?? 0)) : Infinity);
export const hasTimeToAdd = (board: Pick<Board, 'isSlow'>, state: Pick<GameState, 'long'>): boolean => addsLeft(board, state) > 0;

/** What animals can live on: all but the young plants. The same list when nothing is growing */
export const grownOf = ({ patch, growing }: Pick<GameState, 'patch'> & Partial<Pick<GameState, 'growing'>>): string[] =>
  (growing && Object.keys(growing).length > 0 ? patch.filter(id => !growing[id]) : patch);
/** Turns until this plant is grown, or 0 */
export const growsIn = (state: Pick<GameState, 'turn' | 'growing'>, id: string): number => Math.max(0, (state.growing?.[id] ?? 0) - state.turn);
/** The young plant that would give what is missing, the first to be ready, or undefined when none is on its way */
export const waitsFor = (state: Pick<GameState, 'turn' | 'growing'>, providers: string[]): string | undefined => youngOf(state).find(id => providers.includes(id));
/** The young plants, those that are ready first */
export const youngOf = (state: Pick<GameState, 'turn' | 'growing'>): string[] => Object.keys(state.growing ?? {}).sort((a, b) => growsIn(state, a) - growsIn(state, b));
