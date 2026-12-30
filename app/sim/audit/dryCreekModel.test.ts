import { expect, it } from 'vitest';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { wildGameIn } from '../../src/lib/decks';
import { startGame } from '../../src/lib/game';
import { hasGround, likesWetGround } from '../../src/lib/ground';
import { closeSlots, mow, waterLifeCount } from './dryCreekModel';
import type { Slot } from './dryCreekModel';

it('starts closure only once a third opens, and again if its tree is lost', () => {
  const slots: Slot[] = Array.from({ length: 3 }, () => ({ progress: 0, until: 0 }));
  mow(slots, 4, 0, 3);
  closeSlots(slots, [], 4, 3);
  expect(slots[0].progress).toBe(3);
  mow(slots, 4, 4, 3);
  expect(slots[0]).toEqual({ progress: 4, until: 7 });
  closeSlots(slots, [], 6, 3);
  expect(slots[0].progress).toBe(4);
  const unplanted = [{ ...slots[0] }];
  closeSlots(unplanted, [], 7, 3);
  expect(unplanted[0].progress).toBe(0);
  slots[0].tree = 'tree';
  closeSlots(slots, [], 8, 3);
  expect(slots[0]).toEqual({ progress: 4, until: 11 });
  closeSlots(slots, [], 11, 3);
  expect(slots[0].progress).toBe(0);
});

it('counts wet-ground life even when it can survive the dry start', () => {
  const { decks, species, symbiosis } = buildIndexes([basePack]);
  const board = wildGameIn(decks.find(d => d.id === 'beaver_pond')!, species, symbiosis, 'long-dry1~broken_dam')!;
  const wetAndDry = [...board.speciesById.values()].find(s =>
    hasGround(board, { water: 0 }, s.id) && likesWetGround(s))!;
  const dryIntolerant = [...board.speciesById.values()].find(s => !hasGround(board, { water: 0 }, s.id))!;
  expect(wetAndDry).toBeDefined();
  expect(dryIntolerant).toBeDefined();
  expect(waterLifeCount(board, { ...startGame(board), patch: [wetAndDry.id, dryIntolerant.id] })).toBe(2);
});
