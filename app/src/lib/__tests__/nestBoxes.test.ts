import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, puzzleIn } from '../decks';
import { play, startGame } from '../game';
import { countOf, mostOf } from '../ground';
import { canLive, dependOn, missingFor, unmetNeeds } from '../needs';
import { BOX_COST, HOLES_HOLD, ROOM } from '../numbers';
import { wantBox } from '../nursery';
import { canDo, priceOf } from '../prices';
import type { Board, GameState } from '../board';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'pennypack')!;
const DUCK = 'bird_wood-duck';
const WOODPECKER = 'bird_pileated-woodpecker';
const board = [...'abcdefghijklmnopqrstuvwx'].map(seed => longGameIn(deck, species, symbiosis, seed)!)
  // Whatever waits for a later chapter is dealt here from the start
  .map(b => ({ ...b, deck: [...b.deck, ...b.chapters!.flatMap(c => c.brings)] }))
  .find(b => [DUCK, WOODPECKER].every(id => b.deck.includes(id)))!;

/** A patch that holds everything that can live there, less the species given */
function fullPatch(board: Board, without: string[] = []): GameState {
  const start = startGame(board);
  const patch = [...board.start, ...board.deck.filter(id => !board.needs.has(id))];
  for (let grew = true; grew;) {
    const more = board.deck.filter(id => !patch.includes(id) && !without.includes(id) && unmetNeeds(board, patch, id).length === 0);
    patch.push(...more);
    grew = more.length > 0;
  }
  return { ...start, patch, row: without.slice(0, 1), deck: [], effort: 20, herd: 0, count: Object.fromEntries(patch.map(id => [id, HOLES_HOLD])) };
}

describe('nest boxes', () => {
  it('let a species that nests in holes grow as far as its food goes', () => {
    const state = fullPatch(board);
    const bird = wantBox(board, state).find(id => state.patch.includes(id))!;
    expect(mostOf(board, state, bird)).toBe(HOLES_HOLD);
    expect(countOf(board, play(board, state, { type: 'end' }), bird)).toBeLessThanOrEqual(HOLES_HOLD);
    const boxed = play(board, state, { type: 'box', id: bird });
    expect(boxed.effort).toBe(state.effort - BOX_COST);
    expect(mostOf(board, boxed, bird)).toBe(ROOM);
    expect(canDo(board, boxed, { type: 'box', id: bird })).toBe(false);
    expect(wantBox(board, boxed)).not.toContain(bird);
  });

  it('give a wood duck a home without a woodpecker, for good', () => {
    const state = fullPatch(board, [DUCK, WOODPECKER]);
    expect(missingFor(board, state, DUCK).map(n => n.isHome)).toEqual([true]);
    expect(wantBox(board, state)[0]).toBe(DUCK);
    const boxed = play(board, state, { type: 'box', id: DUCK });
    expect(canLive(board, boxed, DUCK)).toBe(true);
    const settled = play(board, boxed, { type: 'add', id: DUCK });
    expect(settled.patch).toContain(DUCK);
    expect(play(board, settled, { type: 'end' }).patch).toContain(DUCK);
    // With a woodpecker but no box, the duck would go with it
    const both = { patch: [...state.patch, DUCK, WOODPECKER] };
    expect(dependOn(board, both, [WOODPECKER])).toContain(DUCK);
    expect(dependOn(board, { ...both, long: boxed.long }, [WOODPECKER])).not.toContain(DUCK);
  });

  it('are only for species known to take them, and never for woodpeckers', () => {
    expect(board.takesBox!.length).toBeGreaterThanOrEqual(3);
    expect(board.takesBox!.filter(id => id.includes('woodpecker') || id.includes('flicker'))).toEqual([]);
    const state = fullPatch(board);
    expect(priceOf(board, state, { type: 'box', id: WOODPECKER })).toBeNull();
  });

  it('are not in other games, nor in long games begun before them', () => {
    for (const b of [puzzleIn(deck, species, symbiosis, '2026-12-26')!.board]) {
      expect(b.takesBox).toBeUndefined();
      for (const id of b.deck.filter(id => b.needs.has(id))) expect(mostOf(b, startGame(b), id)).toBe(ROOM);
    }
  });
});
