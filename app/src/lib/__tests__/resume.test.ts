import { beforeEach, describe, expect, it } from 'vitest';
import { saveBest, saveLong, saveMode, saveMoves, savePlace } from '../gameStorage';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { puzzleIn } from '../decks';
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
    saveLong('meadow', { seed: 'long-a', moves: [{ type: 'end' }, { type: 'end' }] });
    saveLong('pennypack', { seed: 'long-b', moves: [{ type: 'end' }] });
    expect(now().long).toEqual({ place: decks.find(d => d.id === 'meadow')!.name, turn: 3, mode: 'long' });
  });

  it('leaves out a long game in which nothing was done', () => {
    saveLong('pennypack', { seed: 'long-a', moves: [] });
    expect(now().long).toBeNull();
  });

  it('offers the game played last, also where animals come by themselves', () => {
    saveMode('wild');
    saveLong('pennypack/wild', { seed: 'long-a', moves: [{ type: 'end' }] });
    saveLong('pennypack', { seed: 'long-b', moves: [{ type: 'end' }] });
    expect(now().long?.mode).toBe('wild');
    saveMode('long');
    expect(now().long?.mode).toBe('long');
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
