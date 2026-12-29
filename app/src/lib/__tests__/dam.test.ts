import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, puzzleIn } from '../decks';
import { play, startGame } from '../game';
import { isAtHome, isTooWet, isWet, likesDryGround, likesWetGround } from '../ground';
import { BEAVERS_DAM, DAM_COST, DAM_HOLDS, MEND_COST, MEND_WITHIN, NEW_ANIMALS, ROOM, ROOM_AWAY, ROOM_TOO_WET } from '../numbers';
import { roomFor } from '../population';
import { canDo, priceOf } from '../prices';
import { plantsAtRisk, setbackOf } from '../trouble';
import type { Board, GameState } from '../board';

const { species, symbiosis, decks, speciesById } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'pennypack')!;
const BEAVER = 'mammal_beaver';
const boards = Array.from({ length: 30 }, (_, i) => 'long-p3' + (100 + i)).map(seed => longGameIn(deck, species, symbiosis, seed)!);
const board = boards.find(b => b.setting.id === 'creek')!;

/** Chapter 2, without deer, and with these species besides the starting ones */
function later(board: Board, more: string[] = [], beavers = 0): GameState {
  const start = startGame(board);
  const patch = [...new Set([...board.start, ...more, ...(beavers ? ['plant_black-willow', BEAVER] : [])])];
  return {
    ...start, patch, herd: 0, effort: 60, deck: start.deck.filter(id => !patch.includes(id)), row: start.row.filter(id => !patch.includes(id)),
    count: { ...Object.fromEntries(patch.map(id => [id, 8])), ...(beavers && { [BEAVER]: beavers }) },
    long: { ...start.long!, stood: 1, wentOn: true },
  };
}
const dam = (board: Board, state: GameState) => play(board, state, { type: 'dam' });
const end = (board: Board, state: GameState) => play(board, state, { type: 'end' });

describe('a dam', () => {
  it('can be built in chapter 2, and brings life of wet ground', () => {
    expect(priceOf(board, startGame(board), { type: 'dam' })).toBeNull();
    const state = later(board);
    const wet = dam(board, state);
    expect(wet.effort).toBe(state.effort - DAM_COST);
    expect(board.wetLife!.length).toBeGreaterThan(0);
    expect(board.wetLife!.every(id => wet.deck.includes(id) || wet.row.includes(id))).toBe(true);
    expect(board.wetLife!.every(id => likesWetGround(speciesById.get(id)!) && isAtHome(board, wet, id))).toBe(true);
  });

  it('leaves less room for plants of dry ground, but does not take them', () => {
    const dry = board.deck.concat(board.start).find(id => likesDryGround(speciesById.get(id)!) && isAtHome(board, startGame(board), id))!;
    const state = later(board, [dry]);
    expect(roomFor(board, state, dry)).toBe(ROOM);
    let wet = dam(board, state);
    expect(isTooWet(board, wet, dry)).toBe(true);
    expect(roomFor(board, wet, dry)).toBe(ROOM_TOO_WET);
    // Plants of other land have no more room than before
    expect(ROOM_TOO_WET).toBeLessThanOrEqual(ROOM_AWAY);
    wet = end(board, { ...wet, turn: 0 });
    expect(wet.count[dry]).toBeLessThan(8);
    expect(wet.count[dry]).toBeGreaterThanOrEqual(ROOM_TOO_WET);
  });

  it('washed out unless mended', () => {
    const state = later(board);
    let wet = dam(board, state);
    expect(priceOf(board, wet, { type: 'dam' })).toBeNull();
    while (wet.long!.damUntil! - wet.turn > MEND_WITHIN) wet = end(board, wet);
    expect(priceOf(board, wet, { type: 'dam' })).toBe(MEND_COST);
    const mended = dam(board, { ...wet, effort: 60 });
    expect(mended.long!.damUntil).toBe(wet.turn + DAM_HOLDS);
    // Mending deals nothing new
    expect(mended.row).toEqual(wet.row);
    while (isWet(wet) && wet.turn < state.turn + 2 * DAM_HOLDS) wet = end(board, wet);
    expect(wet.turn).toBe(state.turn + DAM_HOLDS);
    expect(wet.news.join(' ')).toContain('washed out');
  });

  it('is built and kept up by enough beavers, in any chapter', () => {
    const few = end(board, { ...later(board, [], NEW_ANIMALS), long: startGame(board).long });
    expect(few.count[BEAVER] >= BEAVERS_DAM || !isWet(few)).toBe(true);
    let state = end(board, { ...later(board, [], 7), long: startGame(board).long });
    expect(isWet(state)).toBe(true);
    expect(canDo(board, { ...state, effort: 60 }, { type: 'dam' })).toBe(false);
    for (let i = 0; i < DAM_HOLDS + 2 && state.patch.includes(BEAVER); i++) {
      state = end(board, { ...state, herd: 0, cover: {} });
      if (state.patch.includes(BEAVER)) expect(isWet(state)).toBe(true);
    }
  });

  it('keeps a drought from doing harm', () => {
    const drought = boards.find(b => b.setting.id === 'creek' && b.setbacks!.some(s => s.id === 'drought'))!;
    const dry = later(drought, ['plant_spotted-jewelweed', 'plant_common-cattail']);
    const at = { ...dry, long: { ...dry.long!, strikes: drought.setbackStrikes + 12 * drought.setbacks!.findIndex(s => s.id === 'drought') } };
    expect(setbackOf(drought, at).setback.id).toBe('drought');
    expect(plantsAtRisk(drought, at.patch, setbackOf(drought, at).setback).length).toBeGreaterThan(0);
    const wet = dam(drought, at);
    expect(plantsAtRisk(drought, wet.patch, setbackOf(drought, wet).setback)).toEqual([]);
    expect(priceOf(drought, wet, { type: 'protect' })).toBeNull();
  });

  it('is not for the marsh, daily puzzles', () => {
    const others = [
      longGameIn(decks.find(d => d.id === 'tinicum')!, species, symbiosis, 'a')!,
      puzzleIn(deck, species, symbiosis, '2026-12-26')!.board,
    ];
    for (const other of others) expect(other.wetLife).toBeUndefined();
  });
});
