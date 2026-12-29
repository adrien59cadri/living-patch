import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, puzzleIn, wildGameIn } from '../decks';
import { lostNext, play, startGame } from '../game';
import { canLive, risksOf, settledBy, settlersOf } from '../needs';
import { AT_RISK_ROOM } from '../numbers';
import { roomFor } from '../population';
import { LEFT_FIRST, firstToLeave, setbackOf } from '../trouble';
import type { Board, GameState } from '../board';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const boards = decks.flatMap(d => ['a', 'b', 'c'].map(seed => longGameIn(d, species, symbiosis, seed)!));

/** An animal with a single kind of food that it is not closely tied to, and nothing else going on */
function atRisk(board: Board): { state: GameState; id: string; food: string } {
  const start = startGame(board);
  for (const [id, soft] of board.soft!) {
    if (!soft.some(n => n.kind === 'food') || soft.some(n => n.kind === 'home')) continue;
    for (const food of board.needs.get(id)![0].providers.filter(p => !board.needs.has(p))) {
      const patch = [food, id];
      const state = { ...start, patch, row: [], herd: 0, count: { [food]: 12, [id]: 2 } };
      if (risksOf(board, state, id).length > 0 && canLive(board, { ...state, patch: [food] }, id)) return { state, id, food };
    }
  }
  throw new Error('no such animal');
}

describe('soft needs', () => {
  it('put an animal at risk with one kind of food, and a second kind settles it', () => {
    const board = boards[0];
    const { state, id } = atRisk(board);
    expect(roomFor(board, state, id)).toBe(AT_RISK_ROOM);
    const [second] = settlersOf(board, state, id, risksOf(board, state, id)[0]);
    expect(settledBy(board, state, second)).toContain(id);
    expect(risksOf(board, { ...state, patch: [...state.patch, second] }, id)).toEqual([]);
  });

  it('make it leave first when a setback strikes, as announced, but not when that is held off', () => {
    const board = { ...boards[0], invaders: [] };
    const { state, id } = atRisk(board);
    const { setback } = setbackOf(board, state);
    const eve = { ...state, turn: state.long!.strikes - 1 };
    expect(firstToLeave(board, eve, setback)).toEqual([id]);
    expect(lostNext(board, eve)).toContain(id);
    const after = play(board, eve, { type: 'end' });
    expect(after.lost.find(l => l.id === id)!.reason).toContain(LEFT_FIRST);
    // It can be brought in again later
    expect(after.deck).toContain(id);
    expect(play(board, { ...eve, isProtected: true }, { type: 'end' }).patch).toContain(id);
  });

  it('can always be met with what was dealt', () => {
    for (const board of boards) {
      const all = [...board.needs.keys(), ...board.speciesById.keys()];
      for (const [, soft] of board.soft!) for (const { providers } of soft) {
        expect(providers.length).toBeGreaterThan(0);
        expect(providers.every(p => all.includes(p))).toBe(true);
      }
    }
  });

  it('are only in long games begun since, where the player chooses who comes', () => {
    expect(puzzleIn(decks[0], species, symbiosis, '2027-01-05')!.board.soft).toBeUndefined();
    const wild = wildGameIn(decks[0], species, symbiosis, 'a')!;
    const patch = [...wild.needs.keys()];
    expect(patch.flatMap(id => risksOf(wild, { patch }, id))).toEqual([]);
  });
});
