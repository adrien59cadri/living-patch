import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { wildGameIn } from '../decks';
import { startGame } from '../game';
import type { GameState } from '../game';
import { begunPlaces, readOpen, restartWorld, saveLong, saveOpen } from '../gameStorage';
import { openPlaces, opensNow, progressOf } from '../opening';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const map = decks.filter(d => d.region === 'northeast_pa');
const scope = { region: 'northeast_pa', places: map.map(d => d.id) };
const BEGIN = map.filter(d => !d.waits_for).map(d => d.id).sort();
const open = () => openPlaces(map, readOpen(scope), begunPlaces(scope.places)).sort();
/** A patch, as it is dealt but for what is given */
const patchAt = (place: string, change: (state: GameState) => Partial<GameState>) => {
  const board = wildGameIn(map.find(d => d.id === place)!, species, symbiosis, 'long-abcde')!;
  const state = startGame(board);
  return { board, state: { ...state, ...change(state) } };
};
const inChapter = (chapter: number) => (s: GameState) => ({ long: { ...s.long!, chapter } });
const game = { seed: 'long-abcde', rules: 22, moves: [{ type: 'end' as const }] };

describe('places that open as you go', () => {
  it('begin with three places, then with the one that was picked', () => {
    expect(BEGIN).toEqual(['beaver_pond', 'meadow', 'pennypack']);
    saveOpen(scope);
    expect(open()).toEqual(BEGIN);
    saveLong('meadow/wild', game);
    expect(open()).toEqual(['meadow']);
  });

  it('open the other beginnings after chapter 1, and those that wait only for what they wait for', () => {
    expect(opensNow('meadow', patchAt('meadow', inChapter(1)), map)).toEqual([]);
    expect(opensNow('meadow', patchAt('meadow', inChapter(2)), map).sort()).toEqual(['beaver_pond', 'pennypack']);
    expect(opensNow('beaver_pond', patchAt('beaver_pond', inChapter(2)), map)).not.toContain('tinicum');
    expect(opensNow('beaver_pond', patchAt('beaver_pond', inChapter(3)), map)).toContain('tinicum');
    const banks = map.find(d => d.id === 'pennypack')!.species.filter(id => species.find(s => s.id === id)?.holds_banks);
    const bank = (n: number) => patchAt('pennypack', s => ({ patch: [...s.patch.filter(id => !banks.includes(id)), ...banks.slice(0, n)] }));
    expect(progressOf('living_bank', bank(2))).toEqual({ now: 2, needed: 3 });
    expect(opensNow('pennypack', bank(2), map)).toEqual([]);
    expect(opensNow('pennypack', bank(3), map)).toEqual(['tinicum']);
    const shared = patchAt('pennypack', s => ({ long: { ...s.long!, isShared: true } }));
    expect(opensNow('pennypack', shared, map)).toEqual(['backyard_wood']);
  });

  it('stay open, also once what opened them is gone, until the map is restarted', () => {
    saveOpen(scope);
    saveLong('beaver_pond/wild', game);
    saveOpen(scope, ['tinicum']);
    expect(open()).toEqual(['beaver_pond', 'tinicum']);
    saveOpen(scope);
    expect(open()).toEqual(['beaver_pond', 'tinicum']);
    restartWorld(scope);
    expect(open()).toEqual(BEGIN);
  });

  it('are all open in a world from before places had to be opened', () => {
    saveLong('tinicum/wild', game);
    expect(open()).toEqual([...scope.places].sort());
    saveOpen(scope);
    saveLong('tinicum/wild', { ...game, moves: [] });
    expect(open()).toEqual([...scope.places].sort());
    restartWorld();
    expect(open()).toEqual(BEGIN);
  });
});
