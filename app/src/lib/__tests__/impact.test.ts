import { describe, expect, test } from 'vitest';
import { simulateLoss } from '../impact';
import { makeSpecies, makeSymbiosis } from '../../test/fixtures';
import type { Symbiosis } from '../../types';

const ids = ['plant_a', 'plant_b', 'insect_x', 'bird_y', 'mammal_z'];
const byId = new Map(ids.map(id => [id, makeSpecies(id, 'tree')]));
const run = (focal: string, sym: Symbiosis[], map = byId) => {
  const { impacts, released } = simulateLoss(focal, sym, map);
  return { levels: Object.fromEntries(impacts.map(i => [i.species.id, i.level])), impacts, released: released.map(s => s.id) };
};
const critical = { strength: 'critical' } as const;

describe('simulateLoss', () => {
  test('follows critical dependencies outward, wave by wave', () => {
    const { levels, impacts } = run('plant_a', [
      makeSymbiosis('herbivory', 'insect_x', ['plant_a'], critical),
      makeSymbiosis('predation', 'bird_y', ['insect_x'], critical),
      makeSymbiosis('predation', 'mammal_z', ['bird_y'], { strength: 'important' }),
    ]);
    expect(levels).toEqual({ insect_x: 'severe', bird_y: 'severe', mammal_z: 'strained' });
    expect(impacts.map(i => i.wave)).toEqual([1, 2, 3]);
  });

  test('"any" means one surviving option is enough', () => {
    const sym = makeSymbiosis('herbivory', 'insect_x', ['plant_a', 'plant_b'], { ...critical, fulfillment: 'any' });
    const { levels, impacts } = run('plant_a', [sym, makeSymbiosis('predation', 'bird_y', ['insect_x'], critical)]);
    expect(levels).toEqual({ insect_x: 'minor' });
    expect(impacts[0].alternatives).toBe(1);
  });

  test('"all" means losing one breaks it', () => {
    const sym = makeSymbiosis('herbivory', 'insect_x', ['plant_a', 'plant_b'], { ...critical, fulfillment: 'all' });
    expect(run('plant_a', [sym]).levels).toEqual({ insect_x: 'severe' });
  });

  test('separate entries for the same need count as alternatives', () => {
    const { levels } = run('plant_a', [
      makeSymbiosis('herbivory', 'insect_x', ['plant_a'], critical),
      makeSymbiosis('herbivory', 'insect_x', ['plant_b'], { strength: 'incidental' }),
    ]);
    expect(levels).toEqual({ insect_x: 'strained' });
  });

  test('mutualism hurts both sides; predation only the predator', () => {
    const mutual = [makeSymbiosis('mutualism', 'insect_x', ['plant_a'], critical)];
    expect(run('insect_x', mutual).levels).toEqual({ plant_a: 'severe' });
    expect(run('plant_a', mutual).levels).toEqual({ insect_x: 'severe' });

    const hunt = [makeSymbiosis('predation', 'bird_y', ['insect_x'], critical)];
    expect(run('bird_y', hunt)).toMatchObject({ levels: {}, released: ['insect_x'] });
  });

  test('competitors and suppressed species are released, in either direction', () => {
    const sym = [makeSymbiosis('competition', 'bird_y', ['mammal_z']), makeSymbiosis('amensalism', 'plant_a', ['plant_b'])];
    expect(run('mammal_z', sym).released).toEqual(['bird_y']);
    expect(run('bird_y', sym).released).toEqual(['mammal_z']);
    expect(run('plant_a', sym).released).toEqual(['plant_b']);
    expect(run('plant_b', sym).released).toEqual([]);
  });

  test('terminates on circular dependencies', () => {
    const { levels } = run('plant_b', [
      makeSymbiosis('herbivory', 'insect_x', ['plant_b'], critical),
      makeSymbiosis('mutualism', 'insect_x', ['plant_a'], critical),
      makeSymbiosis('predation', 'bird_y', ['insect_x'], critical),
    ]);
    expect(levels).toEqual({ insect_x: 'severe', plant_a: 'severe', bird_y: 'severe' });
  });

  test('losing a group loses its members', () => {
    const map = new Map(byId).set('plant_a', makeSpecies('plant_a', 'tree', { taxonomic_group: 'group_g' }));
    map.set('group_g', makeSpecies('group_g', 'tree'));
    expect(run('group_g', [makeSymbiosis('herbivory', 'insect_x', ['plant_a'], critical)], map).levels).toEqual({ insect_x: 'severe' });
  });
});
