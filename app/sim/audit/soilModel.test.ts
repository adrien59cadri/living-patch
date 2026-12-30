import { expect, it } from 'vitest';
import { nextSoilStage } from './soilModel';

it('keeps the no-soil field at full room without recovery effects', () => {
  expect(nextSoilStage('no-soil', 0, 0, 0)).toBe(2);
});

it('advances the timed proxy at its declared turn thresholds', () => {
  expect(nextSoilStage('timed', 0, 11, 0)).toBe(0);
  expect(nextSoilStage('timed', 0, 12, 0)).toBe(1);
  expect(nextSoilStage('timed', 1, 23, 0)).toBe(1);
  expect(nextSoilStage('timed', 1, 24, 0)).toBe(2);
});

it('advances the cover proxy only after enough long-resident plant kinds', () => {
  expect(nextSoilStage('persistent-cover', 0, 20, 3)).toBe(0);
  expect(nextSoilStage('persistent-cover', 0, 20, 4)).toBe(1);
  expect(nextSoilStage('persistent-cover', 1, 20, 6)).toBe(1);
  expect(nextSoilStage('persistent-cover', 1, 20, 7)).toBe(2);
});
