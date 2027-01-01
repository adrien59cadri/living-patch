import { beforeEach, describe, expect, it } from 'vitest';
import { dayForPlace, saveBest, saveLong, saveMode, saveMoves, savePlace } from '../gameStorage';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { puzzleIn } from '../decks';
import { lastPath } from '../playPaths';
import { resumeOf } from '../resume';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const day = '2027-01-05';
const now = () => resumeOf(decks, day);
beforeEach(() => localStorage.clear());

describe('what the home page picks up', () => {
  it('has nothing to go on with for someone new', () => {
    expect(now()).toEqual({ long: null, day: 'new', isNew: true });
  });

  it('knows the long game of the place played last, and its turn', () => {
    savePlace('meadow');
    saveLong('meadow', { rules: 24, seed: 'long-a', moves: [{ type: 'end' }, { type: 'end' }] });
    saveLong('pennypack', { rules: 24, seed: 'long-b', moves: [{ type: 'end' }] });
    expect(now().long).toEqual({ id: 'meadow', place: decks.find(d => d.id === 'meadow')!.name, turn: 3, mode: 'long' });
  });

  it('leaves out a long game in which nothing was done', () => {
    saveLong('pennypack', { rules: 24, seed: 'long-a', moves: [] });
    expect(now().long).toBeNull();
  });

  it('offers the game played last, also where animals come by themselves', () => {
    saveMode('wild');
    saveLong('pennypack/wild', { rules: 24, seed: 'long-a', moves: [{ type: 'end' }] });
    saveLong('pennypack', { rules: 24, seed: 'long-b', moves: [{ type: 'end' }] });
    expect(now().long?.mode).toBe('wild');
    saveMode('long');
    expect(now().long?.mode).toBe('long');
  });

  it('keeps the way back to a patch of the world while single patches are played elsewhere', () => {
    saveLong('tinicum/wild', { rules: 24, seed: 'long-a', moves: [{ type: 'end' }] });
    saveLong('meadow', { rules: 24, seed: 'long-b', moves: [{ type: 'end' }] });
    saveMode('wild', 'tinicum');
    savePlace('meadow');
    saveMode('day', 'meadow');
    expect(now().long).toMatchObject({ id: 'tinicum', mode: 'wild' });
    expect(lastPath(decks)).toBe('/play/today');
    saveMode('day', 'meadow', true);
    expect(lastPath(decks)).toBe('/play/practice');
    saveMode('long', 'meadow');
    expect(now().long).toMatchObject({ id: 'meadow', mode: 'long' });
    expect(lastPath(decks)).toBe('/play/long/meadow');
  });

  it("finds today's patch under the seed the game keeps it by, in every place", () => {
    for (const deck of decks) {
      localStorage.clear();
      savePlace(deck.id);
      const { seed } = puzzleIn(deck, species, symbiosis, day)!.board;
      saveMoves(day, seed, [{ type: 'end' }]);
      expect(now().day, deck.id).toBe('started');
      saveBest(seed, 50);
      expect(now().day, deck.id).toBe('done');
    }
  });
});

it('keeps a plain day already started, including after undo, separate from new goal games', () => {
  const day = '2027-01-02';
  savePlace('meadow');
  expect(dayForPlace(day, 'meadow')).toBe(day + '~deer');
  saveMoves(day, day + '~deer@meadow', [{ type: 'end' }]);
  expect(resumeOf(decks, day).day).toBe('started');
  saveMoves(day, day, [{ type: 'end' }]);
  expect(dayForPlace(day, 'pennypack')).toBe(day);
  saveMoves(day, day, []);
  expect(dayForPlace(day, 'pennypack')).toBe(day);
  expect(dayForPlace(day, 'meadow')).toBe(day + '~deer');
});
