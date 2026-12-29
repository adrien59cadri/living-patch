import { expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn } from '../decks';
import { play, startGame } from '../game';
import { mostOf } from '../ground';
import { ROOM } from '../numbers';
import { costOf } from '../prices';
import { GROWTH, growthFit } from '../growth';
import { LIGHT, lightFit } from '../light';
import { WATER, fitAt } from '../water';
import { fitWords, nextStep, stepsOf, workPreview } from '../habitatSteps';

const { decks, species, symbiosis } = buildIndexes([basePack]);
const boardFor = (place: string) => longGameIn(decks.find(d => d.id === place)!, species, symbiosis, 'long-p3100')!;

for (const [place, key, steps, fit] of [
  ['meadow', 'woody', GROWTH, growthFit],
  ['backyard_wood', 'light', LIGHT, lightFit],
  ['beaver_pond', 'water', WATER, fitAt],
] as const) {
  it('names the preferred steps and current limits for every species in ' + place, () => {
    const b = boardFor(place);
    const start = startGame(b);
    for (const id of decks.find(d => d.id === place)!.species) {
      const sp = b.speciesById.get(id)!;
      const fits = steps.map((_, i) => fit(sp, i, true));
      for (const [i, step] of steps.entries()) {
        const s = { ...start, [key]: i };
        const info = fitWords(b, s, id)!;
        expect(info.fits).toEqual(fits);
        expect(info.now).toBe(i);
        if (fits.every(f => f === 'full')) expect(info.note).toMatch(/every step/);
        else {
          expect(info.note).toContain(step.name.toLowerCase());
          const best = steps.filter((_, n) => fits[n] === 'full').map(x => x.name.toLowerCase());
          expect(info.note).toContain(best.length ? best.join(' or ') : 'No ideal');
        }
        if (fits[i] === 'none') expect(info.cost).toContain('Cannot live');
        else {
          if (mostOf(b, s, id) < ROOM) expect(info.cost).toContain('Room for ' + mostOf(b, s, id));
          if (!b.needs.has(id) && !s.patch.includes(id) && costOf(b, s, id).away) expect(info.cost).toContain('extra effort');
        }
      }
    }
  });
}

it('previews mowing without spending effort and stays absent on ordinary land', () => {
  const b = boardFor('meadow');
  const s = { ...startGame(b), woody: 2, effort: 10 };
  const move = { type: 'mow_part' } as const;
  expect(workPreview(b, s, move)?.result).toContain(GROWTH[play(b, s, move).woody!].name);
  expect(nextStep(b, s)?.name).toBe(GROWTH[3].name);
  expect(s.effort).toBe(10);
  expect(stepsOf(startGame(boardFor('pennypack')))).toBeUndefined();
});
