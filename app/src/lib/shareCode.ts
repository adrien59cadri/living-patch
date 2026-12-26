import { play, startGame } from './game';
import type { Board, GameState, Move } from './game';
import { RULES_VERSION } from './gameStorage';

/**
 * A game as a code: the patch, everything the player did, undos included, and how long they waited before
 * each action. Enough to replay it exactly. Nothing is sent anywhere: the player copies it and shares it.
 */
export const FEEL_LABELS = { fun: 'Fun', hard: 'Too hard', confusing: 'Confusing' };
export type Feel = keyof typeof FEEL_LABELS;
export type Action = Move | { type: 'undo' };
export interface Step {
  action: Action;
  /** Whole seconds since the action before */
  wait: number;
}
export interface SharedGame {
  /** Which rules it was played with. Another version may not play out the same */
  rules: number;
  seed: string;
  steps: Step[];
  /** The answer to "How was it?" */
  feel?: Feel;
}

const PREFIX = 'lp1.';
const LETTERS: Record<Action['type'], string> = { add: 'a', pull: 'p', fence: 'f', cull: 'c', volunteer: 'v', protect: 'o', swap: 's', end: 'e', undo: 'u' };
const TYPES = Object.fromEntries(Object.entries(LETTERS).map(([type, letter]) => [letter, type])) as Record<string, Action['type']>;
/** Far longer than any game, so a huge paste can't freeze the page */
const LONGEST = 20000;

const toCode = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromCode = (code: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

export function encodeGame({ rules, seed, steps, feel }: SharedGame): string {
  // "12a:plant_x" is: waited 12 seconds, then added plant_x
  const said = steps.map(({ action, wait }) => `${wait}${LETTERS[action.type]}${'id' in action ? `:${action.id}` : ''}`);
  return PREFIX + toCode(JSON.stringify([rules, seed, said.join(' '), feel ?? '']));
}

/** Null when the text is not a code. Codes are pasted in by hand, so nothing in them is trusted. */
export function decodeGame(text: string): SharedGame | null {
  const code = text.replace(/\s/g, '');
  if (!code.startsWith(PREFIX) || code.length > LONGEST) return null;
  try {
    const [rules, seed, said, feel] = JSON.parse(fromCode(code.slice(PREFIX.length))) as unknown[];
    if (typeof rules !== 'number' || typeof seed !== 'string' || typeof said !== 'string') return null;
    const steps = said === '' ? [] : said.split(' ').map((part): Step => {
      const [, wait, letter, id] = /^(\d{1,7})([a-z])(?::(.+))?$/.exec(part) ?? [];
      const type = TYPES[letter];
      const named = type === 'add' || type === 'pull' || type === 'fence';
      if (!type || named !== (id !== undefined)) throw new Error('not a step');
      return { action: (named ? { type, id } : { type }) as Action, wait: Number(wait) };
    });
    return { rules, seed, steps, feel: typeof feel === 'string' && Object.keys(FEEL_LABELS).includes(feel) ? (feel as Feel) : undefined };
  } catch {
    return null;
  }
}

/** The moves that stand after these steps, without those that were taken back. */
export function movesFromSteps(steps: Step[]): Move[] {
  const moves: Move[] = [];
  for (const { action } of steps) {
    if (action.type === 'undo') moves.pop();
    else moves.push(action);
  }
  return moves;
}

/** The game after each step, starting with the untouched patch. Null when these rules or data can't replay it. */
export function replaySteps(board: Board, game: SharedGame): GameState[] | null {
  if (game.rules !== RULES_VERSION) return null;
  const states = [startGame(board)];
  const past = [states[0]];
  for (const { action } of game.steps) {
    if (action.type === 'undo') {
      if (past.length === 1) return null;
      past.pop();
    } else {
      const before = past[past.length - 1];
      const after = play(board, before, action);
      if (after === before) return null;
      past.push(after);
    }
    states.push(past[past.length - 1]);
  }
  return states;
}
