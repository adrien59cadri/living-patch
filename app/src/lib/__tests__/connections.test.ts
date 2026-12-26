import { describe, expect, it } from 'vitest';
import { countConnections } from '../connections';
import { EMPTY_FILTERS, filterSpecies, getFilterOptions } from '../filters';
import { getFilterSections } from '../filterSections';
import { makeSpecies, makeSymbiosis } from '../../test/fixtures';
import { buildIndexes } from '../../data';
import type { LoadedPack } from '../../data';
import taxaFile from '../../../../pack-tools/taxa.json';
import baseFile from '../../../../pack-tools/packs/0-base.json';

describe('connections', () => {
  it('counts each partner once, in both directions, and leaves out what is not loaded', () => {
    const species = [makeSpecies('oak', 'tree'), makeSpecies('jay', 'songbird'), makeSpecies('moss', 'moss')];
    const counts = countConnections(species, [
      makeSymbiosis('herbivory', 'jay', ['oak']), makeSymbiosis('mutualism', 'jay', ['oak', 'not-loaded']), makeSymbiosis('mutualism', 'oak', ['jay']),
    ]);
    expect([...counts]).toEqual([['oak', 1], ['jay', 1], ['moss', 0]]);
  });
});

describe('keystone species', () => {
  const { species } = buildIndexes([{ ...baseFile, taxa: taxaFile.taxa } as unknown as LoadedPack]);

  it('can all be found with the keystone filters', () => {
    const { items } = getFilterSections(getFilterOptions(species)).find(s => s.key === 'keystone_types')!;
    const found = filterSpecies(species, { ...EMPTY_FILTERS, keystone_types: items });
    expect(found.map(s => s.id).sort()).toEqual(species.filter(s => s.is_keystone).map(s => s.id).sort());
  });
});
