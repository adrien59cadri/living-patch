import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { codeIn, debugLogOf, shortCodeIn, shortLogOf } from '../debugLog';
import { longGameIn, wildGameIn } from '../decks';
import { lackOf } from '../arrivals';
import { play, replay, startGame } from '../game';
import { countOf, isPlant } from '../ground';
import { canLive, unmetNeeds } from '../needs';
import { birthsOf } from '../population';
import { canAdd } from '../prices';
import type { GameState, Move } from '../board';
import { ADDS_A_TURN, addsLeft, growsFor, growsIn, grownOf } from '../slow';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const end: Move = { type: 'end' };
const board = wildGameIn(decks[0], species, symbiosis, 'slow-abcde')!;
const rich = (state: GameState): GameState => ({ ...state, effort: 100 });

describe('the slower pace', () => {
  it('is part of the seed, and leaves other games as they were', () => {
    expect(board.isSlow).toBe(true);
    const usual = longGameIn(decks[0], species, symbiosis, 'long-abcde')!;
    expect(usual.isSlow).toBeUndefined();
    let state = rich(startGame(usual));
    for (let i = 0; i < ADDS_A_TURN + 1; i++) state = play(usual, state, { type: 'add', id: state.row.find(id => canAdd(usual, state, id))! });
    expect(state.patch).toHaveLength(usual.start.length + ADDS_A_TURN + 1);
    expect(state.growing).toBeUndefined();
  });

  it('lets in a few species a turn', () => {
    let state = rich(startGame(board));
    for (let i = 0; i < ADDS_A_TURN; i++) state = play(board, state, { type: 'add', id: state.row.find(id => canAdd(board, state, id))! });
    expect(addsLeft(board, state)).toBe(0);
    expect(state.row.some(id => canLive(board, state, id))).toBe(true);
    expect(state.row.some(id => canAdd(board, state, id))).toBe(false);
    expect(addsLeft(board, play(board, state, end))).toBe(ADDS_A_TURN);
  });

  it('holds back animals until their plant is grown', () => {
    // A plant and an animal that only lacks it
    const from = { ...rich(startGame(board)), herd: 0 };
    const pile = [...from.row, ...from.deck];
    const animals = pile.filter(id => board.needs.has(id));
    const [plant, animal] = pile.filter(id => isPlant(board.speciesById.get(id)!)).flatMap(p =>
      animals.filter(a => unmetNeeds(board, from.patch, a).length > 0 && unmetNeeds(board, [...from.patch, p], a).length === 0).map(a => [p, a]))[0];
    let state = play(board, { ...from, row: [plant, ...from.row.slice(1)], deck: pile.filter(id => id !== plant) }, { type: 'add', id: plant });
    const turns = growsFor(board.speciesById.get(plant)!);
    const calm = { ...board, invaders: [], browsed: new Map() };
    for (let left = turns; left > 0; left--) {
      expect(growsIn(state, plant)).toBe(left);
      expect(grownOf(state)).not.toContain(plant);
      expect(birthsOf(calm, state, plant)).toBe(0);
      expect(lackOf(calm, state, animal)?.kind).toBe('need');
      state = play(calm, state, end);
    }
    expect(countOf(calm, state, plant)).toBeGreaterThan(0);
    expect(grownOf(state)).toContain(plant);
    expect(state.news.join()).toContain('grown');
    expect(lackOf(calm, state, animal)?.kind).not.toBe('need');
  });

  it('plays back the same from its moves, and from both kinds of log', () => {
    let state = startGame(board);
    const moves: Move[] = [];
    const make = (m: Move) => { moves.push(m); state = play(board, state, m); };
    for (let turn = 0; turn < 12; turn++) {
      for (let id; (id = state.row.find(c => canAdd(board, state, c)));) make({ type: 'add', id });
      make(end);
    }
    expect(replay(board, moves)).toEqual(state);
    const code = { place: 'pennypack', mode: 'wild' as const, seed: board.seed, rules: board.rules, moves };
    expect(codeIn(debugLogOf(board, state, code))).toMatchObject({ seed: board.seed, moves });
    expect(shortCodeIn(shortLogOf(board, state, code), () => board)).toMatchObject({ seed: board.seed, moves });
  });
});
