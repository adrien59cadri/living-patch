import { describe, expect, test } from 'vitest';
import { rankPlants } from '../planting';
import { makeSpecies, makeSymbiosis } from '../../test/fixtures';

const oak = makeSpecies('plant_oak', 'tree', { taxonomic_group: 'group_oaks', habitat: ['forest'] });
const milkweed = makeSpecies('plant_milkweed', 'wildflower', { habitat: ['meadow'] });
const invader = makeSpecies('plant_invader', 'vine', { status: 'i' });
const parasite = makeSpecies('plant_parasite', 'wildflower');
const jay = makeSpecies('bird_jay', 'songbird');
const moth = makeSpecies('insect_moth', 'moth');
const fungus = makeSpecies('fungus_f', 'fungus');
const species = [oak, milkweed, invader, parasite, jay, moth, fungus];

const symbiosis = [
  makeSymbiosis('mutualism', 'bird_jay', ['plant_oak'], { strength: 'critical' }),
  makeSymbiosis('herbivory', 'insect_moth', ['group_oaks']),
  makeSymbiosis('herbivory', 'insect_moth', ['plant_milkweed']),
  makeSymbiosis('herbivory', 'insect_moth', ['plant_invader']),
  makeSymbiosis('herbivory', 'insect_moth', ['plant_parasite']),
  makeSymbiosis('parasitism', 'plant_parasite', ['plant_oak']),
  makeSymbiosis('mutualism', 'plant_oak', ['fungus_f']),
];
const rankedIds = (filters = {}) => rankPlants(species, symbiosis, filters).map(r => r.plant.id);

describe('rankPlants', () => {
  test('ranks by animals supported, counting group-level links once per animal', () => {
    const [first, second] = rankPlants(species, symbiosis);
    expect(first.plant.id).toBe('plant_oak');
    expect(first.supports.map(s => s.species.id)).toEqual(['bird_jay', 'insect_moth']);
    expect(first.criticalCount).toBe(1);
    expect(second.plant.id).toBe('plant_milkweed');
  });

  test('leaves out invasive and parasitic plants', () => {
    expect(rankedIds()).toEqual(['plant_oak', 'plant_milkweed']);
  });

  test('filters by habitat, form and region', () => {
    expect(rankedIds({ habitat: 'meadow' })).toEqual(['plant_milkweed']);
    expect(rankedIds({ form: 'tree' })).toEqual(['plant_oak']);
    expect(rankedIds({ region: 'france' })).toEqual([]);
  });
});
