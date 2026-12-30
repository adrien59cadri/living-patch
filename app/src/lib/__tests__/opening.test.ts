import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { wildGameIn } from '../decks';
import { startGame } from '../game';
import type { GameState } from '../board';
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
const game = { seed: 'long-abcde', rules: 24, moves: [{ type: 'end' as const }] };

describe('places that open as you go', () => {
  it('begin with a choice of two places, then with the one that was picked', () => {
    expect(BEGIN).toEqual(['backyard_wood', 'beaver_pond']);
    saveOpen(scope);
    expect(open()).toEqual(BEGIN);
    saveLong('beaver_pond/wild', game);
    expect(open()).toEqual(['beaver_pond']);
  });

  it('open the other beginnings after chapter 1, and those that wait only for what they wait for', () => {
    expect(opensNow('beaver_pond', patchAt('beaver_pond', inChapter(1)), map)).toEqual([]);
    expect(opensNow('beaver_pond', patchAt('beaver_pond', inChapter(2)), map)).toEqual(['backyard_wood']);
    expect(opensNow('beaver_pond', patchAt('beaver_pond', inChapter(3)), map).sort()).toEqual(['backyard_wood', 'meadow', 'pennypack']);
    expect(opensNow('backyard_wood', patchAt('backyard_wood', inChapter(3)), map).sort()).toEqual(['beaver_pond', 'meadow', 'upper_pennypack']);
    const banks = map.find(d => d.id === 'pennypack')!.species.filter(id => species.find(s => s.id === id)?.holds_banks);
    const bank = (n: number) => patchAt('pennypack', s => ({ patch: [...s.patch.filter(id => !banks.includes(id)), ...banks.slice(0, n)] }));
    expect(progressOf('living_bank', bank(2))).toEqual({ now: 2, needed: 3 });
    expect(opensNow('pennypack', bank(2), map)).toEqual([]);
    expect(opensNow('pennypack', bank(3), map).sort()).toEqual(['tinicum', 'upper_pennypack']);
    expect(opensNow('pennypack', patchAt('pennypack', inChapter(3)), map)).toContain('pennypack_mouth');
    expect(opensNow('meadow', patchAt('meadow', inChapter(2)), map)).not.toContain('worn_field');
    expect(opensNow('meadow', patchAt('meadow', inChapter(3)), map)).toContain('worn_field');
  });

  it('open one after another until all are open, whatever the order', () => {
    // A place that is done does all that others wait for
    const opens = (done: string[]) => map.filter(d => BEGIN.includes(d.id) || d.waits_for!.some(w => done.includes(w.place))).map(d => d.id);
    let orders = 0;
    const play = (done: string[]) => {
      if (done.length === map.length) { orders++; return; }
      const next = (done.length === 0 ? BEGIN : opens(done)).filter(id => !done.includes(id));
      expect(next.length, done.join(', ')).toBeGreaterThan(0);
      // Early on there is always a choice
      if (done.length < 3) expect(next.length, done.join(', ')).toBeGreaterThan(1);
      for (const id of next) play([...done, id]);
    };
    play([]);
    expect(orders).toBeGreaterThan(20);
  });

  it('keep what was open in a world from before', () => {
    // Begun at the creek, when the meadow opened after its first chapter
    saveLong('pennypack/wild', game);
    saveOpen(scope, ['meadow', 'beaver_pond']);
    expect(open()).toEqual(['beaver_pond', 'meadow', 'pennypack']);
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

});
