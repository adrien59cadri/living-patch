import { describe, it, expect } from 'vitest';
import { GuideSpeciesSchema, InteractionSchema, TaxonSchema } from '../../lib/schema.js';
import { INTERACTION_VERBS, categoryOf, wordsOf } from '../../lib/interactions.js';

const taxon = { id: 'bird_blue-jay', common_name: 'Blue Jay', latin_name: 'Cyanocitta cristata', form: 'songbird' };
const entry = { id: 'bird_blue-jay' };
const interaction = {
  verb: 'spreads_seeds_of',
  source: 'bird_blue-jay',
  targets: ['plant_white-oak'],
  regions: ['northeast_pa'],
  strength: 'critical',
  notes: 'Caches acorns.',
};
const evidence = [{ title: 'Blue jay', url: 'https://en.wikipedia.org/wiki/Blue_jay' }];

describe('TaxonSchema', () => {
  it('accepts a minimal taxon and one with an image', () => {
    expect(TaxonSchema.safeParse(taxon).success).toBe(true);
    const image = { url: 'https://upload.wikimedia.org/a.jpg', author: 'Someone' };
    expect(TaxonSchema.safeParse({ ...taxon, image }).success).toBe(true);
  });

  it('rejects an invalid IUCN code (regression: v1 silently accepted any value)', () => {
    expect(TaxonSchema.safeParse({ ...taxon, conservation_status: 'LC' }).success).toBe(true);
    expect(TaxonSchema.safeParse({ ...taxon, conservation_status: 'Least Concern' }).success).toBe(false);
  });

  it('rejects misspelled fields, bad image URLs and bad IDs', () => {
    expect(TaxonSchema.safeParse({ ...taxon, conservation_staus: 'LC' }).success).toBe(false);
    expect(TaxonSchema.safeParse({ ...taxon, image: { url: 'nope', author: 'x' } }).success).toBe(false);
    expect(TaxonSchema.safeParse({ ...taxon, id: 'Blue Jay' }).success).toBe(false);
  });

  it('keeps regional facts out of the taxon', () => {
    expect(TaxonSchema.safeParse({ ...taxon, status: 'i' }).success).toBe(false);
  });
});

describe('GuideSpeciesSchema', () => {
  it('names the word to use instead of an old one, and refuses an unknown one', () => {
    const find = (habitat: string) => GuideSpeciesSchema.safeParse({ ...entry, habitat: [habitat] }).error?.issues[0].message;
    expect(find('woodland_edge')).toContain('Use "forest_edge"');
    expect(find('leaf_litter')).toContain('not a word in vocabulary.ts');
    expect(find('forest_edge')).toBeUndefined();
  });

  it('rejects empty lists, and months that are not numbers', () => {
    expect(GuideSpeciesSchema.safeParse({ ...entry, habitat: [] }).success).toBe(false);
    expect(GuideSpeciesSchema.safeParse({ ...entry, active_months: [{ from: 11, to: 2 }] }).success).toBe(true);
    expect(GuideSpeciesSchema.safeParse({ ...entry, active_months: ['Nov-Feb'] }).success).toBe(false);
  });

  it('accepts sourced plant facts and rejects unknown values or missing quotes', () => {
    const source = { title: 'Source', url: 'https://example.org', quote: 'A supporting passage' };
    const facts = {
      soil: { values: ['moist', 'wet'], evidence: source },
      shade: { values: ['sun', 'part_shade'], evidence: source },
      root_depth: { value: 'shallow', evidence: source },
    };
    expect(GuideSpeciesSchema.safeParse({ ...entry, ...facts }).success).toBe(true);
    expect(GuideSpeciesSchema.safeParse({ ...entry, soil: { ...facts.soil, values: [] } }).success).toBe(false);
    expect(GuideSpeciesSchema.safeParse({ ...entry, root_depth: { ...facts.root_depth, value: 'unknown' } }).success).toBe(false);
    expect(GuideSpeciesSchema.safeParse({ ...entry, shade: { ...facts.shade, evidence: { ...source, quote: '' } } }).success).toBe(false);
    expect(GuideSpeciesSchema.safeParse({ ...entry, shade: { ...facts.shade, evidence: { title: source.title, url: source.url } } }).success).toBe(false);
  });
});

describe('InteractionSchema', () => {
  it('accepts known verbs only', () => {
    expect(InteractionSchema.safeParse(interaction).success).toBe(true);
    expect(InteractionSchema.safeParse({ ...interaction, verb: 'mutualism' }).success).toBe(false);
  });

  it('requires confidence and evidence together', () => {
    expect(InteractionSchema.safeParse({ ...interaction, confidence: 'documented' }).success).toBe(false);
    expect(InteractionSchema.safeParse({ ...interaction, evidence }).success).toBe(false);
    expect(InteractionSchema.safeParse({ ...interaction, evidence, confidence: 'documented' }).success).toBe(true);
  });

  it('rejects fulfillment on one target and self-interaction', () => {
    expect(InteractionSchema.safeParse({ ...interaction, fulfillment: 'any' }).success).toBe(false);
    expect(InteractionSchema.safeParse({ ...interaction, targets: ['bird_blue-jay'] }).success).toBe(false);
  });
});

describe('what a link takes', () => {
  const link = { ...interaction, verb: 'eats', takes: ['eggs'] };
  it('fits the verb', () => {
    expect(InteractionSchema.safeParse(link).success).toBe(true);
    expect(InteractionSchema.safeParse({ ...link, takes: ['bark'] }).success).toBe(false);
    expect(InteractionSchema.safeParse({ ...link, verb: 'eats_plant' }).success).toBe(false);
    expect(InteractionSchema.safeParse({ ...link, by: 'egg' }).success).toBe(false);
  });
});

describe('interaction verbs', () => {
  it('derives the category from the verb', () => {
    expect(categoryOf('raises_young_on')).toBe('herbivory');
    expect(categoryOf('pollinates')).toBe('mutualism');
  });

  it('says what is eaten, and when only the young eat it', () => {
    const crow = { verb: 'eats', takes: ['eggs', 'goslings'] } as const;
    expect(wordsOf({ ...crow, takes: [...crow.takes] })).toEqual({ label: 'eats eggs and goslings of', inverse: 'loses eggs and goslings to' });
    expect(wordsOf({ verb: 'eats_plant', by: 'tadpole' })).toMatchObject({ label: 'feeds on', whileYoung: 'while still a tadpole', many: 'tadpoles' });
  });

  it('gives every verb readable phrases in both directions', () => {
    for (const verb of Object.values(INTERACTION_VERBS)) {
      expect(verb.label).toMatch(/^[a-z ]+$/);
      expect(verb.inverse).toMatch(/^[a-z ]+$/);
    }
  });
});
