import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadDataset } from '../../lib/dataset.js';
import { parseTsv, suggestElton } from '../../lib/data-suggest.js';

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
  });

  it('prioritizes animals without food and counts group targets represented in a deck', () => {
    const result = suggestElton(fixture(), [input], 'meadow');
    expect(result.suggestions.map(s => [s.animal, s.foodSpeciesInDeck])).toEqual([
      ['bird_barn-swallow', 0], ['bird_blue-jay', 1],
    ]);
    expect(result.suggestions[0].originalSources).toEqual(['Ref_1: Test source']);
    expect(result.suggestions[0].comparison).toBe('missing here');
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

  it('rejects unknown decks and unresolved or invalid source data', () => {
    expect(() => suggestElton(fixture(), [input], 'unknown')).toThrow('Unknown deck');
    expect(() => suggestElton(fixture(), [{ ...input, sources: 'Ref_ID\tFull Reference\nRef_2\tOther\n' }]))
      .toThrow('Missing reference');
    expect(() => suggestElton(fixture(), [{ ...input, data: input.data.replace('\t100\t', '\tinvalid\t') }]))
      .toThrow('Invalid Diet-Inv');
  });
});
