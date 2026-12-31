import { describe, expect, test } from 'vitest';
import { buildIndexes } from '../../data';
import type { LoadedPack } from '../../data';
import { EMPTY_FILTERS, filterSpecies, getFilterOptions, upToDate } from '../filters';
import { viewInRegion } from '../occurrences';
import { resolveLifeListAliases } from '../lifeListUtils';
import type { Interaction } from '../../../../pack-tools/lib/schema';
import type { LifeListEntry, Sighting } from '../../types';

function pack(id: string, region: Interaction['regions'][number], status: 'i' | undefined, habitat: 'forest' | 'meadow'): LoadedPack {
  const evidence = { title: 'Source', url: 'https://example.org', quote: 'A supporting passage' };
  return {
    metadata: { id, createdDate: '2026-01-01T00:00:00Z', author: 'T', version: '1.0.0', schemaVersion: '3.0.0', description: 'd', status: 'published' },
    taxa: [
      { id: 'plant_vine', aliases: ['vine_old'], common_name: 'Vine', latin_name: 'Vinea alba', form: 'vine' },
      { id: 'insect_moth', common_name: 'Moth', latin_name: 'Mothus unus', form: 'moth' },
    ],
    data: {
      occurrences: [
        { taxon_id: 'plant_vine', region, habitat: [habitat], functional_description: `In ${region}`, ...(status ? {
          status, soil: { values: ['wet'], evidence }, shade: { values: ['sun'], evidence }, root_depth: { value: 'shallow', evidence },
        } : {}) },
        { taxon_id: 'insect_moth', region, functional_description: 'A moth' },
      ],
      taxonomic_groups: [],
      interactions: [{ verb: 'raises_young_on', source: 'insect_moth', targets: ['plant_vine'], regions: [region], strength: 'critical', notes: 'n' }],
      relations: [], decks: [], paths: [], lines: [], planned: [], campaigns: [],
    },
  };
}
const data = buildIndexes([pack('pa', 'northeast_pa', 'i', 'forest'), pack('fr', 'france', undefined, 'meadow')]);

describe('one species in two regions', () => {
  test('is one entry with two occurrences, and shared interactions appear once', () => {
    expect(data.species.map(s => s.id)).toEqual(['plant_vine', 'insect_moth']);
    expect(data.speciesById.get('plant_vine')?.occurrences).toHaveLength(2);
    expect(data.symbiosis).toHaveLength(1);
    expect(data.symbiosis[0]).toMatchObject({ type: 'herbivory', regions: ['northeast_pa', 'france'] });
  });

  test('shows each region without leaking the other', () => {
    const vine = data.speciesById.get('plant_vine')!;
    expect(viewInRegion(vine, 'northeast_pa')).toMatchObject({ status: 'i', habitat: ['forest'] });
    const french = viewInRegion(vine, 'france');
    expect(viewInRegion(vine, 'northeast_pa')).toMatchObject({
      soil: { values: ['wet'] }, shade: { values: ['sun'] }, root_depth: { value: 'shallow' },
    });
    expect(french.status).toBeUndefined();
    expect(french.soil).toBeUndefined();
    expect(french.shade).toBeUndefined();
    expect(french.root_depth).toBeUndefined();
    expect(french.functional_description).toBe('In france');
  });

  test('regional filters must match in the same region', () => {
    const find = (f: object) => filterSpecies(data.species, { ...EMPTY_FILTERS, ...f }).map(s => s.id);
    expect(find({ ecological_statuses: ['i'], areas: ['northeast_pa'] })).toEqual(['plant_vine']);
    expect(find({ ecological_statuses: ['i'], areas: ['france'] })).toEqual([]);
    expect(find({ habitats: ['meadow'], areas: ['northeast_pa'] })).toEqual([]);
    expect(getFilterOptions(data.species).areas).toEqual(['france', 'northeast_pa']);
  });

  test('links with an old word still work', () => {
    expect(upToDate('habitat', ['woodland_edge', 'forest_edge', 'scrub', 'meadow'])).toEqual(['forest_edge', 'scrub', 'meadow']);
    expect(upToDate('form', ['falcon', 'bird'])).toEqual(['raptor', 'bird']);
  });

  test('knows the current ID for a retired one', () => {
    expect(data.currentIdByAlias.get('vine_old')).toBe('plant_vine');
  });
});

describe('resolveLifeListAliases', () => {
  const aliases = new Map([['old', 'new']]);
  const entry = (speciesId: string, extra: Partial<LifeListEntry> = {}): LifeListEntry => ({
    speciesId, tier: 'noticed', sightingCount: 1, lastUpdated: 1, ...extra,
  });
  const sighting = (id: string, speciesId: string): Sighting => ({ id, speciesId, date: '2026-01-01', createdAt: 1 });

  test('combines records without losing a sighting', () => {
    const result = resolveLifeListAliases(
      [entry('new', { firstSightedDate: '2026-05-01', lastUpdated: 5 }), entry('old', { firstSightedDate: '2025-01-01', sightingCount: 2, tier: 'familiar' })],
      [sighting('a', 'new'), sighting('b', 'old'), sighting('c', 'old')],
      aliases,
    );
    expect(result?.entries).toEqual([
      { speciesId: 'new', tier: 'familiar', firstSightedDate: '2025-01-01', sightingCount: 3, lastUpdated: 5 },
    ]);
    expect(result?.sightings.map(s => s.speciesId)).toEqual(['new', 'new', 'new']);
  });

  test('returns null when nothing needs changing, so it cannot loop', () => {
    expect(resolveLifeListAliases([entry('new')], [sighting('a', 'new')], aliases)).toBeNull();
  });
});
