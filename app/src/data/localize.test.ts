import { describe, expect, it } from 'vitest';
import type { BundledPack } from '../../../pack-tools/lib/schema';
import { getAltNames, getCommonName } from '../lib/labels';
import { EMPTY_FILTERS, filterSpecies } from '../lib/filters';
import { basePack } from '../test/realData';
import { buildIndexes } from './index';

const pack = {
  metadata: { id: 'fr' },
  taxa: [
    { id: 'mammal_otter', common_name: { en: 'Eurasian Otter', fr: "Loutre d'Europe" }, short_name: 'Otter', latin_name: 'Lutra lutra', form: 'mustelid' },
    { id: 'fish_trout', common_name: 'Brown Trout', short_name: 'Trout', latin_name: 'Salmo trutta', form: 'fish' },
  ],
  data: {
    occurrences: [
      { taxon_id: 'mammal_otter', region: 'france', functional_description: { en: 'Hunts at night.', fr: 'Chasse la nuit.' }, life_stages: [{ name: { en: 'Pup', fr: 'Loutron' }, description: 'In the holt.' }] },
      { taxon_id: 'fish_trout', region: 'france', functional_description: 'Needs cold water.' },
    ],
    taxonomic_groups: [],
    interactions: [{ verb: 'eats', source: 'mammal_otter', targets: ['fish_trout'], regions: ['france'], strength: 'important', notes: { en: 'Mostly fish.', fr: 'Surtout du poisson.' } }],
    relations: [], decks: [], paths: [], lines: [], campaigns: [],
  },
} as unknown as BundledPack;

describe('species texts in two languages', () => {
  const [en, fr] = [buildIndexes([pack], 'en'), buildIndexes([pack], 'fr')];
  const otter = (d: typeof en) => d.speciesById.get('mammal_otter')!;

  it('shows the chosen language', () => {
    expect(getCommonName(otter(en).common_name)).toBe('Eurasian Otter');
    expect(getCommonName(otter(fr).common_name)).toBe("Loutre d'Europe");
    expect(otter(fr).functional_description).toBe('Chasse la nuit.');
    expect(otter(fr).occurrences![0].functional_description).toBe('Chasse la nuit.');
    expect(otter(fr).life_stages![0].name).toBe('Loutron');
    expect(fr.symbiosis[0].notes).toBe('Surtout du poisson.');
  });

  it('falls back to English where there is no French', () => {
    const trout = fr.speciesById.get('fish_trout')!;
    expect(getCommonName(trout.common_name)).toBe('Brown Trout');
    expect(trout.short_name).toBe('Trout');
    expect(trout.functional_description).toBe('Needs cold water.');
    expect(otter(fr).life_stages![0].description).toBe('In the holt.');
  });

  it('does not show an English short name in place of a French one', () => {
    expect(otter(en).short_name).toBe('Otter');
    expect(otter(fr).short_name).toBeUndefined();
  });

  it('gives the other name beside the one shown', () => {
    expect(getAltNames(otter(en).common_name)).toEqual([{ lang: 'fr', name: "Loutre d'Europe" }]);
    expect(getAltNames(otter(fr).common_name)).toEqual([{ lang: 'en', name: 'Eurasian Otter' }]);
  });

  it('finds a species by either name, whatever the language', () => {
    for (const d of [en, fr]) {
      for (const search of ['loutre', 'otter']) {
        expect(filterSpecies(d.species, { ...EMPTY_FILTERS, search }).map(s => s.id), search).toContain('mammal_otter');
      }
    }
  });

  it('changes words only: the same species, links and places', () => {
    const [a, b] = [buildIndexes([basePack], 'en'), buildIndexes([basePack], 'fr')];
    expect(b.species.map(s => s.id)).toEqual(a.species.map(s => s.id));
    expect(b.symbiosis.map(s => [s.verb, s.source, s.targets])).toEqual(a.symbiosis.map(s => [s.verb, s.source, s.targets]));
    expect(b.decks).toEqual(a.decks);
  });

  it('localizes each story beat and falls back for older campaign text', () => {
    const [en, fr] = [buildIndexes([basePack], 'en'), buildIndexes([basePack], 'fr')];
    const english = en.storyCampaigns.find(c => c.id === 'first_stream')!;
    const french = fr.storyCampaigns.find(c => c.id === 'first_stream')!;
    expect(french.steps.map(s => s.id)).toEqual(english.steps.map(s => s.id));
    for (let i = 0; i < 5; i++) {
      expect(french.steps[i].name).not.toBe(english.steps[i].name);
      expect(french.steps[i].before).not.toBe(english.steps[i].before);
      expect(french.steps[i].after).not.toBe(english.steps[i].after);
    }
    expect(fr.campaigns[0].steps[0].before).toBe(en.campaigns[0].steps[0].before);
  });
});
