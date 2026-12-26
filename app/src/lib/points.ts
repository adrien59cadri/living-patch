import { EFFORT_PER_TURN, HELD_BONUS, STEP_POINTS, THREATENED_BONUS, foodChains, isThreatened, nameOf, play, scoreOf, startGame, unlockedBy } from './game';
import type { Board, GameState, Goal, Link, Move, Score } from './game';

/**
 * Says where points come from. The lines of a turn always add up to the change in the score.
 */
export interface PointLine {
  text: string;
  /** Null when the line is not about points */
  points: number | null;
}

type Patch = Pick<GameState, 'patch' | 'held'>;

/** "Cattail, Muskrat and 2 more" */
function listed(names: string[], most = 3): string {
  const shown = names.length > most ? names.slice(0, most - 1) : names;
  const rest = names.length - shown.length;
  const parts = rest > 0 ? [...shown, `${rest} more`] : shown;
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
}

const linksIn = (board: Board, patch: string[]) => {
  const here = new Set(patch);
  return board.links.filter(l => here.has(l.from) && here.has(l.to));
};

/** Every point gained or lost between two patches. `why` says what happened to species that are gone. */
export function pointLines(board: Board, before: Patch, after: Patch, why = new Map<string, string>()): PointLine[] {
  const lines: PointLine[] = [];
  const name = (id: string) => nameOf(board, id);
  const [was, is] = [foodChains(board, before.patch), foodChains(board, after.patch)];
  const worth = (chain: string[] | undefined) => STEP_POINTS[(chain?.length ?? 1) - 1];
  const rare = (id: string) => (isThreatened(board.speciesById.get(id)!) ? THREATENED_BONUS : 0);

  for (const [id, chain] of is) {
    const points = worth(chain) - worth(was.get(id));
    if (points !== 0) {
      const path = chain.map(name).join(' → ');
      lines.push({ points, text: !was.has(id) ? `Food chain: ${path}` : `${name(id)} is now ${points > 0 ? 'higher' : 'lower'} in its food chain: ${path}` });
    }
    if (!was.has(id) && rare(id)) lines.push({ points: rare(id), text: `${name(id)} is threatened` });
  }

  // Named after the species at the end that came or went, so the list says who is at the other end
  const linkLine = (links: Link[], changed: (id: string) => boolean, sign: 1 | -1) => {
    if (links.length === 0) return;
    const others = [...new Set(links.map(l => (changed(l.from) ? l.to : l.from)))].map(name);
    lines.push({
      points: sign * links.length,
      text: sign > 0
        ? `${links.length} link${links.length === 1 ? '' : 's'}: with ${listed(others)}`
        : `${links.length} link${links.length === 1 ? '' : 's'} broken`,
    });
  };
  const key = (l: Link) => `${l.from}|${l.to}`;
  const [had, has] = [linksIn(board, before.patch), linksIn(board, after.patch)];
  const [hadKeys, hasKeys] = [new Set(had.map(key)), new Set(has.map(key))];
  linkLine(has.filter(l => !hadKeys.has(key(l))), id => !was.has(id), 1);

  const gone = before.patch.filter(id => !is.has(id));
  for (const id of gone) {
    const points = worth(was.get(id)) + rare(id);
    lines.push({ points: points > 0 ? -points : null, text: `${name(id)} ${why.get(id) ?? 'is gone'}` });
  }
  linkLine(had.filter(l => !hasKeys.has(key(l))), id => !is.has(id), -1);

  if (after.held && !before.held) lines.push({ points: HELD_BONUS, text: `${board.setback.name} came, and no animal had to leave` });
  return lines;
}

/** What a plant is good for, since it earns nothing for itself. */
function plantLine(board: Board, before: GameState, id: string): string {
  const name = nameOf(board, id);
  const lets = unlockedBy(board, before, id);
  if (lets.length > 0) return `${name} lets in ${listed(lets.map(other => nameOf(board, other)))}`;
  const eaters = before.patch.filter(other => board.needs.get(other)?.some(n => n.providers.includes(id)));
  if (eaters.length > 0) return `${name} gives ${listed(eaters.map(other => nameOf(board, other)))} something else to live on`;
  return `No animal here needs ${name} yet`;
}

/** What one turn did, in the order it matters: points, then why nothing or less was earned, then events. */
export function explainTurn(board: Board, before: GameState, after: GameState, move: Move): PointLine[] {
  const notes: string[] = [];
  if (move.type === 'add' && !board.needs.has(move.id)) notes.push(plantLine(board, before, move.id));
  if (move.type === 'wait') notes.push(`You saved ${EFFORT_PER_TURN} effort. Waiting earns no points by itself`);
  if (move.type === 'swap') notes.push('New cards. Swapping earns no points');
  const lost = after.lost.slice(before.lost.length);
  // Added and lost in the same turn, so it never counted
  notes.push(...lost.filter(l => !before.patch.includes(l.id)).map(l => `${nameOf(board, l.id)} ${l.reason}`));
  return [
    ...pointLines(board, before, after, new Map(lost.map(l => [l.id, l.reason]))),
    ...notes.map(text => ({ text, points: null })),
    ...after.news.map(line => ({ text: line.replace(/\.$/, ''), points: null })),
  ];
}

export interface TurnRecord {
  /** 0 for what the starting plants were already worth */
  turn: number;
  title: string;
  points: number;
  lines: PointLine[];
}

function titleOf(board: Board, move: Move): string {
  switch (move.type) {
    case 'add': return `Added ${nameOf(board, move.id)}`;
    case 'pull': return `Pulled out ${nameOf(board, board.invader!.species.id)}`;
    case 'protect': return board.setback.protect!.label;
    case 'wait': return 'Waited';
    case 'swap': return 'Swapped all cards';
  }
}

/** Every turn of a game, and what each did to the score. The points add up to the total. */
export function turnsOf(board: Board, moves: Move[]): TurnRecord[] {
  let state = startGame(board);
  const record = (turn: number, title: string, lines: PointLine[]): TurnRecord =>
    ({ turn, title, lines, points: lines.reduce((sum, l) => sum + (l.points ?? 0), 0) });
  const start = record(0, 'Starting plants', pointLines(board, { patch: [], held: false }, state));
  const played = moves.map((move, i) => {
    const before = state;
    state = play(board, before, move);
    return record(i + 1, titleOf(board, move), explainTurn(board, before, state, move));
  });
  return start.points > 0 ? [start, ...played] : played;
}

/** The parts of a score. The same four everywhere, so they can be learned. */
export function partsOf(score: Score): { id: 'chain' | 'links' | 'threatened' | 'held'; points: number }[] {
  return [
    { id: 'chain', points: score.chain },
    { id: 'links', points: score.links },
    { id: 'threatened', points: score.threatened * THREATENED_BONUS },
    { id: 'held', points: score.held ? HELD_BONUS : 0 },
  ];
}

/** One thing to try next time: whatever the best game earned most of and this one did not. */
export function tipFor(board: Board, state: GameState, goal: Goal): string {
  const score = scoreOf(board, state.patch, state.held);
  if (score.total >= goal.best) return 'You matched the best game the computer found.';
  const best = partsOf(goal.bestScore);
  const [gap] = partsOf(score).map(({ id, points }, i) => ({ id, missing: best[i].points - points })).sort((a, b) => b.missing - a.missing);
  switch (gap.id) {
    case 'chain':
      return `Build upward: a plant, an animal that eats it, then a hunter. Hunters earn ${STEP_POINTS[2]} and top hunters ${STEP_POINTS[3]}, against ${STEP_POINTS[1]} for a plant eater.`;
    case 'links':
      return 'Look for species that link to several already in your patch. Each link is a point.';
    case 'held':
      return state.isProtected
        ? `Paying to stop the setback was safe, but it gave up the ${HELD_BONUS}-point bonus.`
        : `Before the setback strikes, give every animal a second source of food. If none has to leave, you earn ${HELD_BONUS}.`;
    case 'threatened':
      return `Watch for threatened species. They cost 1 more effort, and earn ${THREATENED_BONUS} extra.`;
  }
}
