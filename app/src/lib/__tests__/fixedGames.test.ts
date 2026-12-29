/// <reference types="node" />
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, francePack } from '../../test/realData';
import { shortCodeIn } from '../debugLog';
import { longGameIn, puzzleIn, wildGameIn } from '../decks';
import { goalsNow } from '../chapters';
import { play, startGame } from '../game';
import { nearbyOf } from '../needs';
import { RAISE_SCARCEST } from '../numbers';
import { canDo, priceOf } from '../prices';
import { scoreOf } from '../score';
import type { Board, GameState, Goal, Move } from '../board';
import { LEVEL_IDS } from '../level';
import fixed from './fixedGames.json';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('base64url').slice(0, 10);
const packs = [basePack, francePack];
const data = hash(packs);
const { decks, species, symbiosis } = buildIndexes(packs);

// Player choices only. Campaign events are injected between visits.
function allowed(board: Board, s: GameState) {
  const moves: Move[] = (['stepBack', 'build', 'mend', 'outlet', 'close', 'swap', 'cull', 'wall', 'hunt', 'volunteer', 'protect', 'dam', 'drain',
    'pond', 'crew', 'deer_fence', 'nursery', 'wish', 'goOn', 'end', 'mow', 'mow_part', 'mow_plan',
    'girdle', 'fell', 'gap_plan', 'share'] as const).map(type => ({ type }));
  const targets = {
    add: s.row, pull: Object.keys(s.cover), fence: s.patch, seed: s.patch,
    box: [...s.patch, ...s.row, ...nearbyOf(board, s)], raise: [RAISE_SCARCEST, ...s.patch],
    open: board.opens?.map(o => o.to), ladder: board.opens?.map(o => o.to), corridor: board.roads?.map(r => r.to),
  };
  for (const type of Object.keys(targets) as (keyof typeof targets)[]) {
    for (const id of targets[type] ?? []) moves.push({ type, id });
  }
  return moves.filter(m => canDo(board, s, m)).map(m => [m, priceOf(board, s, m)]);
}

function values(b: Board, s: GameState, goal?: Goal) {
  const goals = goal ? [goal.best, goal.stars] : [s.long?.chapter, goalsNow(b, s).map(g => [g.met, g.progress])];
  const score = scoreOf(b, s.patch, s);
  return {
    cards: hash(s.row), effort: s.effort, herd: s.herd, births: s.herdBirths,
    populations: hash([s.patch, s.count, s.cover]), losses: hash(s.lost),
    goals: hash([goals, s.long?.wish ?? b.wish, s.wished, s.long?.wishes]), score: score.total, breakdown: hash(score),
    allowed: hash(allowed(b, s)),
  };
}

function decode(log: string) {
  let board: Board | null = null;
  let goal: Goal | undefined;
  const code = shortCodeIn(log, ({ place, mode, seed, rules, help }) => {
    const deck = decks.find(d => d.id === place);
    if (!deck) return null;
    if (mode === 'day') {
      const puzzle = puzzleIn(deck, species, symbiosis, seed);
      goal = puzzle?.goal;
      board = puzzle?.board ?? null;
    } else {
      board = mode === 'wild' ? wildGameIn(deck, species, symbiosis, seed, rules, help)
        : longGameIn(deck, species, symbiosis, seed, rules, help);
    }
    return board;
  });
  if (!code || !board) throw new Error(`Cannot decode ${log}. Pack data ${packStatus}.`);
  return { code, board: board as Board, goal };
}

const packStatus = data === fixed.data ? 'unchanged' : 'changed';

it('replays fixed games one turn at a time', () => {
  const update = process.env.UPDATE_FIXED_GAMES === '1';
  const covered = new Set<string>();
  const lands = new Set<string>();
  let slow = false;
  let steppedBack = false;
  const levels = new Set<string>();
  for (const game of fixed.games) {
    const { code, board: b, goal } = decode(game.code);
    covered.add(code.place + '/' + code.mode);
    if (b.isLong) {
      levels.add(b.level ?? 'usual');
      lands.add(b.setting.id + '/' + code.mode);
      slow ||= !!b.isSlow;
      steppedBack ||= code.moves.some(m => m.type === 'stepBack');
    }
    let state = startGame(b);
    const turns: string[] = [];
    const fail = (message: string) => {
      throw new Error(`${game.code}\nTurn ${state.turn + 1}: ${message}. Pack data ${packStatus}.`);
    };
    const check = () => {
      const fields = values(b, state, goal);
      const expected = game.turns[turns.length]?.split(' ');
      if (!update) Object.entries(fields).forEach(([key, value], i) => {
        if (expected?.[i] !== String(value)) fail(`${key} expected ${expected?.[i]}, got ${value}`);
      });
      turns.push(Object.values(fields).join(' '));
    };
    check();
    for (const move of code.moves) {
      const next = play(b, state, move);
      if (next === state) fail('illegal move ' + JSON.stringify(move));
      state = next;
      if (move.type === 'end') check();
    }
    if (update) game.turns = turns;
    else if (turns.length !== game.turns.length) fail('turn count changed');
  }
  // A place with the life of another is only on the map
  for (const deck of decks) for (const mode of deck.life_of ? ['wild'] : ['day', 'long', 'wild']) expect(covered).toContain(deck.id + '/' + mode);
  for (const deck of decks) for (const { land } of deck.lands) for (const mode of ['long', 'wild']) expect(lands).toContain(land + '/' + mode);
  expect(slow && steppedBack).toBe(true);
  expect(levels).toEqual(new Set(LEVEL_IDS));
  if (update) {
    fixed.data = data;
    writeFileSync(new URL('./fixedGames.json', import.meta.url), JSON.stringify(fixed, null, 2) + '\n');
  } else if (packStatus === 'changed') console.info('Pack data changed. Fixed games still match.');
});
