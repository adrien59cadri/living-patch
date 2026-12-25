import { describe, it, expect } from 'vitest';
import { InteractionSchema, OccurrenceSchema, TaxonSchema } from '../../lib/schema.js';
import { INTERACTION_VERBS, categoryOf } from '../../lib/interactions.js';

const taxon = { id: 'bird_blue-jay', common_name: 'Blue Jay', latin_name: 'Cyanocitta cristata', form: 'songbird' };
const occurrence = { taxon_id: 'bird_blue-jay', region: 'northeast_pa', functional_description: 'A jay.' };
const interaction = {
  verb: 'spreads_seeds_of',
  source: 'bird_blue-jay',
  targets: ['plant_white-oak'],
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

describe('OccurrenceSchema', () => {
  it('names the replacement for a deprecated value', () => {
    const result = OccurrenceSchema.safeParse({ ...occurrence, habitat: ['rocky_slopes'] });
    expect(result.error?.issues[0].message).toContain('rocky_slope"');
  });

  it('rejects empty lists', () => {
    expect(OccurrenceSchema.safeParse({ ...occurrence, habitat: [] }).success).toBe(false);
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

describe('interaction verbs', () => {
  it('derives the category from the verb', () => {
    expect(categoryOf('raises_young_on')).toBe('herbivory');
    expect(categoryOf('pollinates')).toBe('mutualism');
  });

  it('gives every verb readable phrases in both directions', () => {
    for (const verb of Object.values(INTERACTION_VERBS)) {
      expect(verb.label).toMatch(/^[a-z ]+$/);
      expect(verb.inverse).toMatch(/^[a-z ]+$/);
    }
  });
});
