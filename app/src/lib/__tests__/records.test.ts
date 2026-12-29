import { beforeEach, describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../decks';
import { startGame } from '../game';
import type { GameState } from '../board';
import { restartWorld, saveLong } from '../gameStorage';
import { MOST_KEPT, clearRecords, hasRecords, readRecords } from '../recordStore';
import { firstsIn, saveFirsts, saveMapRecord, savePatchRecord } from '../records';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const boardOf = (seed: string) => longGameIn(decks[0], species, symbiosis, seed)!;
const board = boardOf('long-abcde');
/** A game in chapter 2 with this many species */
const grown = (n: number, of = board): GameState => {
  const start = startGame(of);
  const patch = [...start.patch, ...start.deck].slice(0, n);
  return { ...start, patch, count: Object.fromEntries(patch.map(id => [id, 4])), long: { ...start.long!, chapter: 2 } };
};
const day = new Date(2026, 11, 28);

describe('achievements', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the best score of a game once its first chapter is done', () => {
    savePatchRecord(board, startGame(board), 'pennypack', day);
    expect(hasRecords()).toBe(false);
    savePatchRecord(board, grown(20), 'pennypack', day);
    savePatchRecord(board, grown(30), 'pennypack', day);
    // Fewer again, as after an undo or a loss
    savePatchRecord(board, grown(10), 'pennypack', day);
    expect(readRecords().patches).toMatchObject([{ place: 'pennypack', species: 30, day: '2026-12-28', rules: board.rules, level: 'usual', isWild: false }]);
  });

  it('lists the best few games of each place, best first', () => {
    for (let i = 0; i < MOST_KEPT + 3; i++) savePatchRecord(boardOf(`long-abcd${i}`), grown(12 + i, boardOf(`long-abcd${i}`)), 'pennypack', day);
    const tinicum = wildGameIn(decks[1], species, symbiosis, 'long-hard-abcde')!;
    savePatchRecord(tinicum, grown(12, tinicum), 'tinicum', day);
    const { patches } = readRecords();
    expect(patches.filter(p => p.place === 'pennypack')).toHaveLength(MOST_KEPT);
    expect(patches.filter(p => p.place === 'tinicum')).toMatchObject([{ isWild: true, level: 'hard' }]);
    expect(patches.map(p => p.points)).toEqual(patches.map(p => p.points).sort((a, b) => b - a));
  });

  it('notes each first once', () => {
    expect(firstsIn(board, startGame(board))).toEqual([]);
    expect(firstsIn(board, grown(55))).toEqual(['rooted', 'species_50']);
    const all = { ...grown(20), long: { ...grown(20).long!, chapter: 4, isDone: true, opened: ['tinicum'], ladders: ['backyard_wood'], isShared: true } };
    expect(firstsIn(board, all)).toEqual(['rooted', 'stands', 'share', 'ladder', 'open']);
    expect(saveFirsts(['rooted', 'open'], day)).toEqual(['rooted', 'open']);
    expect(saveFirsts(['rooted', 'ladder'], day)).toEqual(['ladder']);
    expect(readRecords().firsts.rooted).toBe('2026-12-28');
  });

  it('starts a new score history only in the region restarted', () => {
    const score = (region: string) => saveMapRecord(region, [{ board, state: grown(25) }], 20, day);
    score('france');
    score('northeast_pa');
    saveLong('pennypack/wild', { rules: 24, seed: 'long-map', moves: [{ type: 'end' }] });
    restartWorld({ region: 'northeast_pa', places: ['pennypack'] });
    score('france');
    score('northeast_pa');
    expect(readRecords().maps.map(m => m.map).sort()).toEqual(['france/1', 'northeast_pa/1', 'northeast_pa/2']);
  });

  it('outlives the map, which then counts as another one, and goes only when asked', () => {
    const score = (n: number) => saveMapRecord('northeast_pa', [{ board, state: grown(n) }], 20, day);
    score(20);
    score(30);
    savePatchRecord(board, grown(30), 'pennypack', day);
    saveLong('pennypack/wild', { rules: 24, seed: 'long-abcde', moves: [{ type: 'end' }] });
    restartWorld();
    // Nothing was left to start over, so this is still the same new map
    restartWorld();
    expect(readRecords().patches).toHaveLength(1);
    score(25);
    expect(readRecords().maps.map(m => [m.map, m.species])).toEqual([['northeast_pa/1', 30], ['northeast_pa/2', 25]]);
    clearRecords();
    expect(hasRecords()).toBe(false);
    score(10);
    expect(readRecords().maps.map(m => m.map)).toEqual(['northeast_pa/2']);
  });
});
