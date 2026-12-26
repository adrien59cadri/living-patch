import path from 'path';
import { fileURLToPath } from 'url';
import { describe, it, expect } from 'vitest';
import { bundlePack, checkDataset, loadDataset } from '../../lib/dataset.js';
import type { Interaction, Pack, Taxon } from '../../lib/schema.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');

const taxon = (id: string, latin_name: string, extra: Partial<Taxon> = {}): Taxon => ({
  id, common_name: id, latin_name, form: 'songbird', ...extra,
});
const pack = (id: string, region: string, taxonIds: string[], interactions: Interaction[] = []): Pack => ({
  metadata: {
    id, createdDate: '2026-01-01T00:00:00Z', author: 'T', version: '1.0.0',
    schemaVersion: '2.0.0', description: 'd', status: 'published',
  },
  data: {
    occurrences: taxonIds.map(taxon_id => ({ taxon_id, region, functional_description: 'x' })),
    taxonomic_groups: [], interactions, relations: [], places: [],
  },
});
const eats = (source: string, target: string): Interaction => ({
  verb: 'eats', source, targets: [target], strength: 'important', notes: 'n',
});

describe('the real dataset', () => {
  it('has no errors', () => {
    expect(loadDataset(root).errors).toEqual([]);
  });
});

describe('checkDataset', () => {
  const a = taxon('bird_a', 'Aus bus');
  const b = taxon('bird_b', 'Bus cus');

  it('allows one species in two regions', () => {
    expect(checkDataset([a], [pack('p1', 'here', ['bird_a']), pack('p2', 'there', ['bird_a'])]).errors).toEqual([]);
  });

  it('rejects the same species under two IDs', () => {
    const twin = taxon('mammal_a', 'Aus bus');
    expect(checkDataset([a, twin], [pack('p', 'here', ['bird_a', 'mammal_a'])]).errors[0]).toContain('merge them');
  });

  it('allows several taxa in one wider group', () => {
    const taxa = [taxon('insect_moth', 'Lepidoptera order'), taxon('insect_butterfly', 'Lepidoptera order')];
    expect(checkDataset(taxa, [pack('p', 'here', taxa.map(t => t.id))]).errors).toEqual([]);
  });

  it('rejects interactions that leave the pack, repeat, or reuse an alias', () => {
    expect(checkDataset([a, b], [pack('p1', 'x', ['bird_a'], [eats('bird_a', 'bird_b')]), pack('p2', 'y', ['bird_b'])]).errors[0])
      .toContain('not in this pack');
    expect(checkDataset([a, b], [pack('p', 'x', ['bird_a', 'bird_b'], [eats('bird_a', 'bird_b'), eats('bird_a', 'bird_b')])]).errors[0])
      .toContain('duplicate interaction');
    expect(checkDataset([a, { ...b, aliases: ['bird_a'] }], [pack('p', 'x', ['bird_a', 'bird_b'])]).errors[0])
      .toContain('already in use');
  });
});

describe('life stages in interactions', () => {
  const a = taxon('bird_a', 'Aus bus');
  const b = taxon('bird_b', 'Bus cus');
  const withStage = (source_stage: string) => {
    const p = pack('p', 'here', ['bird_a', 'bird_b'], [{ ...eats('bird_a', 'bird_b'), source_stage }]);
    p.data.occurrences[0].life_stages = [{ icon: 'x', name: 'Larva', description: 'd', months: [] }];
    return checkDataset([a, b], [p]).errors;
  };

  it('accepts a stage listed on the species and rejects any other', () => {
    expect(withStage('Larva')).toEqual([]);
    expect(withStage('Pupa')[0]).toContain('no life stage called "Pupa"');
  });
});

describe('places', () => {
  const a = taxon('bird_a', 'Aus bus');
  const withPlace = (region: string, species: string[]) => {
    const p = pack('p', 'here', ['bird_a']);
    p.data.places = [{ id: 'park', name: 'Park', near: 'town', region, about: 'a', source: 'https://example.com', checked: '2026-01-01', species }];
    return checkDataset([a], [p]).errors;
  };

  it('list species that occur in their region, once each', () => {
    expect(withPlace('here', ['bird_a'])).toEqual([]);
    expect(withPlace('there', ['bird_a'])[0]).toContain('does not occur in there');
    expect(withPlace('here', ['bird_b'])[0]).toContain('does not occur in here');
    expect(withPlace('here', ['bird_a', 'bird_a'])[0]).toContain('twice');
  });
});

describe('bundlePack', () => {
  it('includes only the taxa the pack uses', () => {
    const taxa = [taxon('bird_a', 'Aus bus'), taxon('bird_b', 'Bus cus')];
    expect(bundlePack(pack('p', 'x', ['bird_b']), taxa).taxa.map(t => t.id)).toEqual(['bird_b']);
  });
});
