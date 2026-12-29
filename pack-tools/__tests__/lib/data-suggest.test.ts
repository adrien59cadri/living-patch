import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadDataset } from '../../lib/dataset.js';
import { parseDelimited, parseTsv, suggestElton, suggestHosts, suggestPennsylvania } from '../../lib/data-suggest.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const columns = ['Scientific', 'Diet-Source', 'Diet-Certainty', 'Diet-Inv', 'Diet-Vend', 'Diet-Vect',
  'Diet-Vfish', 'Diet-Vunk', 'Diet-Scav', 'Diet-Fruit', 'Diet-Nect', 'Diet-Seed', 'Diet-PlantO'];
const row = (name: string) => [name, 'Ref_1', 'A', 100, 0, 0, 0, 0, 0, 0, 0, 0, 0].join('\t');
const input = {
  kind: 'bird' as const,
  data: [columns.join('\t'), row('Hirundo rustica'), row('Cyanocitta cristata')].join('\n'),
  sources: 'Ref_ID\tFull Reference\nRef_1\tTest source\n',
};

function fixture() {
  const dataset = loadDataset(root);
  const base = dataset.packs.find(p => p.pack.decks.some(d => d.id === 'meadow'))!;
  const deck = base.pack.decks.find(d => d.id === 'meadow')!;
  const link = dataset.interactions.find(i => i.targets.includes('group_oaks'))!;
  dataset.packs = [{ ...base, pack: { ...base.pack, decks: [{
    ...deck, species: ['bird_barn-swallow', 'bird_blue-jay', 'plant_white-oak'],
  }] } }];
  dataset.interactions = [{
    ...link, source: 'bird_blue-jay', targets: ['group_oaks'], verb: 'eats_seeds', regions: [deck.region],
  }];
  return dataset;
}

describe('dataset suggestions', () => {
  it('parses quoted tabs, newlines and escaped quotes without losing fields', () => {
    expect(parseTsv('name\tsource\nbird\t"one\tline\nand ""two"""\n'))
      .toEqual([{ name: 'bird', source: 'one\tline\nand "two"' }]);
    expect(() => parseTsv('name\tsource\nbird\t"unclosed')).toThrow('Unclosed');
    expect(parseDelimited('name,location\nbird,"Lancaster, PA"\n', ','))
      .toEqual([{ name: 'bird', location: 'Lancaster, PA' }]);
  });

  describe('HOSTS suggestions', () => {
    const header = ['HOSTS ID', 'Insect Genus', 'Insect Species', 'Insect Subspecies',
      'Hostplant Family', 'Hostplant Genus', 'Hostplant Species', 'Hostplant Subspecies/var',
      'Damage', 'Location', 'Lab Rearing'].join(',');
    const record = (id: string, genus: string, species: string) =>
      [id, 'Danaus', 'plexippus', '', 'Family', genus, species, '', '', '"Lancaster, PA"', 'Y'].join(',');

    it('distinguishes existing, new, missing and genus-only leads without claiming primary sources', () => {
      const dataset = fixture();
      const deck = dataset.packs[0].pack.decks[0];
      deck.species = ['insect_monarch-butterfly', 'plant_common-milkweed', 'plant_white-oak'];
      dataset.interactions = [{
        ...dataset.interactions[0], source: 'insect_monarch-butterfly', targets: ['group_milkweeds'],
        verb: 'raises_young_on', regions: [deck.region],
      }];
      const data = [header, record('1', 'Asclepias', 'syriaca'), record('2', 'Quercus', 'alba'),
        record('3', 'Acer', 'rubrum'), record('4', 'Asclepias', '')].join('\n');
      const before = structuredClone(dataset);
      const result = suggestHosts(dataset, data, 'test', 'meadow');
      expect(Object.fromEntries(result.suggestions.map(s => [s.recordId, s.comparison]))).toEqual({
        '1': 'agrees', '2': 'new link', '3': 'missing here', '4': 'uncertain',
      });

      const first = result.suggestions.find(s => s.recordId === '1')!;
      expect(first.location).toBe('Lancaster, PA');
      expect(first.labRearing).toBe('Y');
      expect(first.originalSources).toEqual([]);
      expect(first.sourceStatus).toBe('not supplied');
      expect(dataset).toEqual(before);
    });

    it('reports unmatched moths without treating other insects as absent from HOSTS', () => {
      const dataset = fixture();
      dataset.packs[0].pack.decks[0].species = ['insect_luna-moth', 'insect_american-bumble-bee'];
      const result = suggestHosts(dataset, [header, record('1', 'Asclepias', 'syriaca')].join('\n'), 'test');
      expect(result.notFound).toEqual(['Actias luna']);
      expect(() => suggestHosts(dataset, 'wrong,columns\n1,2', 'test')).toThrow('Invalid HOSTS CSV header');
    });

    it('uses the checked historic insect name without renaming the catalog', () => {
      const dataset = fixture();
      dataset.packs[0].pack.decks[0].species = ['insect_eastern-tent-caterpillar'];
      const data = [header, '1,Malacosoma,americana,,Rosaceae,Prunus,serotina,,,,'].join('\n');
      const result = suggestHosts(dataset, data, 'test');
      expect(result.suggestions[0]).toMatchObject({
        animal: 'insect_eastern-tent-caterpillar',
        scientificName: 'Malacosoma americanum',
        matchedName: 'Malacosoma americana',
      });
      expect(result.notFound).toEqual([]);
    });
  });

  it('prioritizes animals without food and counts group targets represented in a deck', () => {
    const result = suggestElton(fixture(), [input], 'meadow');
    expect(result.suggestions.map(s => [s.animal, s.foodSpeciesInDeck])).toEqual([
      ['bird_barn-swallow', 0], ['bird_blue-jay', 1],
    ]);
    expect(result.suggestions[0].originalSources).toEqual(['Ref_1: Test source']);
    expect(result.suggestions[0].comparison).toBe('agrees');
    expect(result.unavailable).toEqual([]);
  });

  it('reports absent and unavailable species distinctly', () => {
    const dataset = fixture();
    const deck = dataset.packs[0].pack.decks[0];
    deck.species.push('mammal_beaver');
    const result = suggestElton(dataset, [{ ...input, data: [columns.join('\t'), row('Cyanocitta cristata')].join('\n') }], 'meadow');
    expect(result.notFound).toEqual(['Hirundo rustica']);
    expect(result.unavailable).toEqual(['Castor canadensis']);
  });

  it('keeps unspecified sources visible and never changes the loaded data', () => {
    const dataset = fixture();
    const before = structuredClone(dataset);
    const result = suggestElton(dataset, [{ ...input, data: input.data.replace('Ref_1', 'Other') }], 'meadow');
    expect(result.suggestions[0].sourceStatus).toBe('not specified');
    expect(result.suggestions[0].originalSources).toEqual(['Not specified by dataset: Other']);
    expect(dataset).toEqual(before);
  });

  it('labels interpolated data and does not narrow mixed food categories', () => {
    const data = input.data.replace('\tA\t100\t', '\tD1\t0\t').replace(/\t0\t0\t0\t0(?=\n)/, '\t0\t10\t0\t0');
    const result = suggestElton(fixture(), [{ ...input, data }], 'meadow');
    const lead = result.suggestions.find(s => s.animal === 'bird_barn-swallow')!;
    expect(lead.sourceStatus).toBe('interpolated');
    expect(lead.food).toBe('nectar, pollen or plant exudates');
    expect(lead.comparison).toBe('missing here');
  });

  it('rejects unknown decks and unresolved or invalid source data', () => {
    expect(() => suggestElton(fixture(), [input], 'unknown')).toThrow('Unknown deck');
    expect(() => suggestElton(fixture(), [{ ...input, sources: 'Ref_ID\tFull Reference\nRef_2\tOther\n' }]))
      .toThrow('Missing reference');
    expect(() => suggestElton(fixture(), [{ ...input, data: input.data.replace('\t100\t', '\tinvalid\t') }]))
      .toThrow('Invalid Diet-Inv');
  });

  describe('Pennsylvania plant-list suggestions', () => {
    const plant = (Sciname: string, ConceptAlt: string, Nativity: string) =>
      ({ Sciname, ConceptAlt, Nativity, Family: 'test', Comname: 'test' });
    const data = JSON.stringify({ data: [
      plant('Benthamidia florida', '= Cornus florida', 'Native'),
      plant('Urtica dioica ssp. dioica', '= Urtica dioica ssp. dioica', 'Introduced'),
      plant('Urtica gracilis ssp. gracilis', '= Urtica dioica ssp. gracilis', 'Native'),
      plant('Quercus alba', '= Quercus alba', 'Native*'),
      plant('Cirsium arvense', '= Cirsium arvense', 'Native'),
    ] });

    it('distinguishes equivalent names, split concepts, starred status and genuine disagreements', () => {
      const dataset = fixture();
      dataset.packs[0].pack.decks[0].species = [
        'plant_flowering-dogwood', 'plant_stinging-nettle', 'plant_white-oak', 'plant_canada-thistle',
      ];
      const before = structuredClone(dataset);
      const result = suggestPennsylvania(dataset, data, 'test', 'meadow');
      const byId = new Map(result.suggestions.map(s => [s.plant, s]));
      expect(byId.get('plant_flowering-dogwood')).toMatchObject({
        match: 'equivalent', nameComparison: 'says otherwise', nativityComparison: 'agrees',
      });
      expect(byId.get('plant_stinging-nettle')).toMatchObject({
        match: 'partial', nameComparison: 'uncertain', nativityComparison: 'uncertain',
      });
      expect(byId.get('plant_stinging-nettle')!.candidates).toHaveLength(2);
      expect(byId.get('plant_white-oak')!.nativityComparison).toBe('uncertain');
      expect(byId.get('plant_canada-thistle')!.nativityComparison).toBe('says otherwise');
      expect(dataset).toEqual(before);
    });

    it('reports absent names and rejects invalid input', () => {
      const dataset = fixture();
      dataset.packs[0].pack.decks[0].species = ['plant_white-oak', 'plant_black-willow'];
      const result = suggestPennsylvania(dataset, data, 'test');
      expect(result.notFound).toEqual(['Salix nigra']);
      expect(() => suggestPennsylvania(dataset, '{"data":[]}', 'test')).toThrow();
      expect(() => suggestPennsylvania(dataset, data, 'test', 'unknown')).toThrow('Unknown deck');
    });

    it('does not treat a broader or narrower concept as an equivalent name', () => {
      const dataset = fixture();
      dataset.packs[0].pack.decks[0].species = ['plant_white-oak'];
      const result = suggestPennsylvania(dataset, JSON.stringify({
        data: [plant('Quercus example', '< Quercus alba', 'Native')],
      }), 'test');
      expect(result.suggestions[0]).toMatchObject({
        match: 'partial', nameComparison: 'uncertain', nativityComparison: 'uncertain',
      });
    });
  });
});
