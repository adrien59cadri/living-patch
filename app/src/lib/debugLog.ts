import { LONG_RULES } from './rules';
import { play, startGame } from './game';
import { countOf, nameOf } from './ground';
import { canLive } from './needs';
import { RAISE_SCARCEST } from './numbers';
import { costOf, incomeOf } from './prices';
import { totalOf, wishOf } from './score';
import { setbackOf } from './trouble';
import { EVENT_IDS } from '../../../pack-tools/lib/campaign-events';
import { CAMPAIGN_WORK } from '../../../pack-tools/lib/vocabulary';
import type { CampaignWork } from '../../../pack-tools/lib/vocabulary';
import type { Board, GameState, Help, Move } from './board';
import type { Mode } from './gameStorage';
import { causesOf } from './lossCauses';
import { readGivers, writeGivers } from './givers';
import { logOf, movesOf } from './points';
import { timelineOf } from './timeline';

/** All it takes to play a game again exactly: a game has no luck beyond its seed. */
export interface GameCode { place: string; mode: Mode; seed: string; rules?: number; help?: Help; campaignId?: string; campaignKnownAtStart?: CampaignWork[]; moves: Move[] }

const MARK = 'Replay code: ';

/** Moves as short words, such as "add plant_white-oak" */
const encode = ({ moves, ...rest }: GameCode) => JSON.stringify({ ...rest, rules: rest.rules ?? LONG_RULES, moves: moves.map(m => ('id' in m ? `${m.type} ${m.id}` : m.type)) });

/** One letter for each move. A species follows as its place among those it could be, so two letters are enough */
const LETTERS: Record<Move['type'], string> = {
  shell: 'H', stock: 'T', survey: 'R', stepBack: 'V', add: 'a', pull: 'p', fence: 'f', box: 'b', swap: 's', cull: 'c', wall: 'w', hunt: 'h', volunteer: 'v', protect: 'r', dam: 'd', mend: 'M', build: 'B', outlet: 'U', close: 'F', drain: 'n', pond: 'o', crew: 't', deer_fence: 'x', nursery: 'y', raise: 'q', wish: 'i', goOn: 'g', end: 'e', seed: 'j', mow: 'm', mow_part: 'l', mow_plan: 'k', girdle: 'u', fell: 'z', gap_plan: 'G', share: 'S', open: 'O', ladder: 'L', corridor: 'C', event: 'E',
};
const SHORT_MARK = 'Short code: ';
const isCampaignWork = (id: string): id is CampaignWork => CAMPAIGN_WORK.some(work => work === id);
/** The species a move can be about, always in the same order at that point of the game */
const choicesFor = (board: Board, state: GameState, type: Move['type']): string[] =>
  type === 'add' ? state.row : type === 'pull' ? board.invaders.map(i => i.species.id) : type === 'open' || type === 'ladder' ? (board.opens ?? []).map(o => o.to) : type === 'corridor' ? (board.roads ?? []).map(r => r.to) : type === 'event' ? [...EVENT_IDS]
    : [...(type === 'raise' ? [RAISE_SCARCEST] : []), ...[...board.speciesById.keys()].sort()];

/** The game as one short line. Turns in a row in which nothing was done become a number: "e3" */
export function shorten(board: Board, { moves, ...code }: GameCode): string {
  let state = startGame(board);
  const words = moves.map(move => {
    const at = 'id' in move ? `${choicesFor(board, state, move.type).indexOf(move.id)}` : '';
    state = play(board, state, move);
    return LETTERS[move.type] + at;
  }).join('').replace(/e{2,}/g, ends => `e${ends.length}`);
  const help = code.help ? [code.help.place, code.help.name, code.help.species.join(','), code.help.seeds.join(','), code.help.stock?.join(',') ?? '', code.help.brought?.join(',') ?? '', writeGivers(code.help)].join('+').replace(/\+{1,3}$/, '') : '';
  return `${SHORT_MARK}${code.place}/${code.mode}/${code.seed}/${code.rules ?? LONG_RULES}/${words}${code.help || code.campaignId ? `/${help}` : ''}${code.campaignId ? `/k${code.campaignId}+${(code.campaignKnownAtStart ?? []).join(',')}` : ''}`;
}

const helpIn = (text: string): Help => {
  const [place, name, species, seeds, stock, brought, from] = text.split('+');
  const list = (ids = '') => ids.split(',').filter(Boolean);
  const help = { place, name, species: list(species), seeds: list(seeds), ...(stock && { stock: list(stock) }), ...(brought && { brought: list(brought) }) };
  return from ? { ...help, from: readGivers(from, help) } : help;
};

/** Reads a game back from a short code. The board is dealt again from its seed, to know which species each number stands for */
export function shortCodeIn(log: string, boardFor: (code: Omit<GameCode, 'moves'>) => Board | null, limit = Infinity): GameCode | null {
  const line = log.split('\n').find(l => l.startsWith(SHORT_MARK));
  if (!line) return null;
  const [place, mode, seed, rules, words, from, known, extra] = line.slice(SHORT_MARK.length).trim().split('/');
  if (extra !== undefined || words === undefined || (words && !/^[a-zA-Z][a-zA-Z0-9]*$/.test(words))) return null;
  const [campaignId, work, extraKnown] = known?.startsWith('k') ? known.slice(1).split('+') : [];
  const campaignKnownAtStart = work?.split(',').filter(Boolean);
  if (known !== undefined && (!campaignId || !/^[a-z0-9_-]+$/.test(campaignId) || !campaignKnownAtStart || extraKnown !== undefined || !campaignKnownAtStart.every(isCampaignWork))) return null;
  const code = { place, mode: mode as Mode, seed, rules: Number(rules), ...(from && { help: helpIn(from) }), ...(campaignId && campaignKnownAtStart && { campaignId, campaignKnownAtStart: campaignKnownAtStart.filter(isCampaignWork) }) };
  const board = boardFor(code);
  if (!board) return null;
  let state = startGame(board);
  const moves: Move[] = [];
  for (const [, letter, digits] of (words ?? '').matchAll(/([a-zA-Z])(\d*)/g)) {
    const type = (Object.keys(LETTERS) as Move['type'][]).find(t => LETTERS[t] === letter);
    if (!type) return null;
    const isAbout = ['add', 'pull', 'fence', 'box', 'seed', 'raise', 'open', 'ladder', 'corridor', 'event'].includes(type);
    const repeat = isAbout ? 1 : Number(digits || 1);
    if ((isAbout && !digits) || !Number.isSafeInteger(repeat) || repeat < 1 || repeat > limit - moves.length) return null;
    for (let i = 0; i < repeat; i++) {
      const move = (isAbout ? { type, id: choicesFor(board, state, type)[Number(digits)] } : { type }) as Move;
      if ('id' in move && !move.id) return null;
      moves.push(move);
      state = play(board, state, move);
    }
  }
  return { ...code, moves };
}

/** Reads the game back from a pasted log. Null when it has no replay code. */
export function codeIn(log: string): GameCode | null {
  const line = log.split('\n').find(l => l.startsWith(MARK));
  if (!line) return null;
  const { moves, ...rest } = JSON.parse(line.slice(MARK.length)) as Omit<GameCode, 'moves'> & { moves: string[] };
  return { ...rest, moves: moves.map(m => { const [type, id] = m.split(' '); return (id ? { type, id } : { type }) as Move; }) };
}

/** The whole game in little text, for a report. The first line is to check that playing it again ends the same way */
export const shortLogOf = (board: Board, state: GameState, code: GameCode): string =>
  `Build a Patch ${board.seed}, ${board.setting.id}: turn ${state.turn + 1}, ${state.patch.length} species, ${totalOf(board, state)} points\n${shorten(board, code)}`;

/** Every turn, how things stand, what is on offer, and the code to play it again. For finding out what went wrong. */
export function debugLogOf(board: Board, state: GameState, code: GameCode): string {
  const { setback, strikes } = setbackOf(board, state);
  const wish = wishOf(board, state);
  const list = (ids: string[]) => ids.join(', ') || 'none';
  const lost = [...new Set(state.lost.map(l => l.id))].filter(id => !state.patch.includes(id));
  const where = (id: string) => (state.row.includes(id) ? 'on offer' : state.deck.includes(id) ? `${state.deck.indexOf(id) + 1} in the pile` : 'gone for good');
  const line = timelineOf(board, code.moves);
  const causes = line ? causesOf(board, line) : [];
  return [
    logOf(board, movesOf(board, code.moves)),
    ...(state.long?.retreat ? ['Step back v1 · ' + JSON.stringify(state.long.retreat)] : []),
    ...(state.store ? ['Water budget · ' + JSON.stringify(state.store)] : []),
    '',
    `Now: turn ${state.turn + 1}, effort ${state.effort} (+${incomeOf(board, state)} a turn)${board.grazer ? `, ${state.herd} deer` : ''}, ${state.patch.length} species, ${state.deck.length} cards in the pile${state.water === undefined ? '' : `, water ${state.water} of 3`}${state.woody === undefined ? '' : `, trees ${state.woody} of 3`}${state.light === undefined ? '' : `, light ${state.light} of 2`}`,
    `Next setback: ${setback.name}, turn ${strikes}${state.isProtected ? ', protected' : ''}`,
    `Invaders: ${list(Object.entries(state.cover).map(([id, n]) => `${nameOf(board, id)} ${n}`))}`,
    ...(wish ? [`Wish: ${wish.text}, ${wish.progress}`] : []),
    `On offer: ${list(state.row.map(id => `${nameOf(board, id)} (${canLive(board, state, id) ? `costs ${costOf(board, state, id).total}` : 'cannot live here yet'})`))}`,
    `Lost and not back: ${list(lost.map(id => `${nameOf(board, id)} (${where(id)})`))}`,
    ...(causes.length > 0 ? ['Why each was lost:', ...causes.map(c => `  ${c}`)] : []),
    `Patch: ${list(state.patch.map(id => `${nameOf(board, id)} ${countOf(board, state, id)}`))}`,
    '',
    MARK + encode(code),
  ].join('\n');
}
