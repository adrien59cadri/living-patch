import path from 'path';
import { fileURLToPath } from 'url';
import { describe, it, expect } from 'vitest';
import { bundlePack } from '../../lib/bundle.js';
import { checkDataset, loadDataset } from '../../lib/dataset.js';
import { fillDecks } from '../../lib/bundle.js';
import { DeckSchema } from '../../lib/schema.js';
import type { Deck, GuideSpecies, Interaction, Pack, Taxon } from '../../lib/schema.js';
import type { Region } from '../../lib/vocabulary.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');

const taxon = (id: string, latin_name: string, extra: Partial<Taxon> = {}): Taxon => ({
  id, common_name: id, latin_name, form: 'songbird', functional_description: 'x', ...extra,
});
const pack = (id: string, region: Region, species: (string | GuideSpecies)[], decks: Deck[] = []): Pack => ({
  metadata: {
    id, createdDate: '2026-01-01T00:00:00Z', author: 'T', version: '1.0.0',
    schemaVersion: '3.0.0', description: 'd', status: 'published',
  },
  guides: [{ region, species: species.map(s => (typeof s === 'string' ? { id: s } : s)), taxonomic_groups: [], relations: [] }],
  decks, paths: [], lines: [], planned: [], campaigns: [],
});
const eats = (source: string, target: string, regions: Region[] = ['france']): Interaction => ({
  verb: 'eats', source, targets: [target], regions, strength: 'important', notes: 'n',
  confidence: 'documented', evidence: [{ title: 't', url: 'https://example.org' }],
});
const errorsOf = (taxa: Taxon[], packs: Pack[], links: Interaction[] = []) => checkDataset(taxa, packs, links).errors;
const a = taxon('bird_a', 'Aus bus');
const b = taxon('bird_b', 'Bus cus');

describe('the real dataset', () => {
  it('has no errors', () => {
    expect(loadDataset(root).errors).toEqual([]);
  });
});

describe('the catalogue', () => {
  it('rejects the same species under two IDs, but allows several taxa in one wider group', () => {
    expect(errorsOf([a, taxon('mammal_a', 'Aus bus')], [pack('p', 'france', ['bird_a', 'mammal_a'])])[0]).toContain('merge them');
    const taxa = [taxon('insect_moth', 'Lepidoptera order'), taxon('insect_butterfly', 'Lepidoptera order')];
    expect(errorsOf(taxa, [pack('p', 'france', taxa.map(t => t.id))])).toEqual([]);
  });

  it('rejects an alias that is already an ID', () => {
    expect(errorsOf([a, { ...b, aliases: ['bird_a'] }], [pack('p', 'france', ['bird_a', 'bird_b'])])[0]).toContain('already in use');
  });

  it('records a link only where both species are, once for each region', () => {
    const packs = [pack('p1', 'france', ['bird_a', 'bird_b']), pack('p2', 'florida', ['bird_a'])];
    expect(errorsOf([a, b], packs, [eats('bird_a', 'bird_b')])).toEqual([]);
    expect(errorsOf([a, b], packs, [eats('bird_a', 'bird_b', ['florida'])])[0]).toContain('bird_b is not in the florida guide');
    expect(errorsOf([a, b], packs, [eats('bird_a', 'bird_b'), eats('bird_a', 'bird_b')])[0]).toContain('duplicate interaction in france');
  });

  it('needs a source for every link', () => {
    const packs = [pack('p', 'france', ['bird_a', 'bird_b'])];
    expect(errorsOf([a, b], packs, [{ ...eats('bird_a', 'bird_b'), confidence: undefined, evidence: undefined }])[0]).toContain('has no source');
  });

  it('checks the usual diet separately from food eaten only as a tadpole', () => {
    const packs = [pack('p', 'france', ['amphibian_a', 'plant_b'])];
    const frog = taxon('amphibian_a', 'A a', { diet: ['carnivore'] });
    const link = { ...eats(frog.id, 'plant_b'), verb: 'eats_plant' as const };
    const warnings = (young: boolean) => checkDataset([frog, { ...b, id: 'plant_b' }], packs,
      [young ? { ...link, by: 'tadpole' } : link]).warnings.filter(w => w.includes('only carnivore'));
    expect(warnings(false)).toHaveLength(1);
    expect(warnings(true)).toHaveLength(0);
  });

  it('points out what does not go together', () => {
    const packs = [pack('p', 'france', ['bird_a', 'bird_b'])];
    expect(errorsOf([{ ...a, ecological_role: 'producer' }, b], packs, [eats('bird_a', 'bird_b')])[0]).toContain('a plant does not eat');
    const warnings = checkDataset([{ ...a, image: undefined, diet: ['insectivore'] }, b], packs, [{ ...eats('bird_a', 'bird_b'), verb: 'eats_fruit' }]).warnings;
    expect(warnings.some(w => w.includes('is only insectivore'))).toBe(true);
  });
});

describe('guides', () => {
  it('limits regional growing facts to plants, including the broad plant form', () => {
    const root_depth = { value: 'shallow' as const, evidence: { title: 'Source', url: 'https://example.org', quote: 'shallow roots' } };
    const plant = taxon('plant_a', 'Plantus a', { form: 'plant' });
    expect(errorsOf([plant], [pack('p', 'france', [{ id: plant.id, root_depth }])])).toEqual([]);
    expect(errorsOf([a], [pack('p', 'france', [{ id: a.id, root_depth }])]).join()).toContain('not a plant');
  });

  it('may share a species, but there is one for each region', () => {
    expect(errorsOf([a], [pack('p1', 'france', ['bird_a']), pack('p2', 'florida', ['bird_a'])])).toEqual([]);
    expect(errorsOf([a], [pack('p1', 'france', ['bird_a']), pack('p2', 'france', ['bird_a'])])[0]).toContain('already has a guide');
  });

  it('say only what differs from usual, and leave no species without a description', () => {
    expect(errorsOf([a], [pack('p', 'france', [{ id: 'bird_a', functional_description: 'x' }])])[0]).toContain('repeats its usual functional_description');
    expect(errorsOf([{ ...a, functional_description: undefined }], [pack('p', 'france', ['bird_a'])])[0]).toContain('no functional_description');
  });
});

describe('decks', () => {
  it('accepts only positive whole-turn invasion intervals', () => {
    const deck = { id: 'park', name: 'Park', near: 'town', region: 'france', about: 'a', source: 'https://example.com', checked: '2026-01-01',
      lands: [{ land: 'woods', setbacks: ['blight'] }], species: ['bird_a'], map_spot: [0, 0], state: 'published' };
    for (const invader_every of [1, 5, 9]) expect(DeckSchema.safeParse({ ...deck, invader_every }).success).toBe(true);
    for (const invader_every of [0, -1, 2.5]) expect(DeckSchema.safeParse({ ...deck, invader_every }).success).toBe(false);
  });

  it('validates campaign work and reasons for deliberately omitted tools', () => {
    const deck = { id: 'park', name: 'Park', near: 'town', region: 'france', about: 'a', source: 'https://example.com', checked: '2026-01-01',
      lands: [{ land: 'woods', setbacks: ['blight'] }], species: ['bird_a'], map_spot: [0, 0], state: 'published' };
    const parse = (campaign_tools: object) => DeckSchema.safeParse({ ...deck, campaign_tools }).success;
    expect(parse({ available: ['volunteer', 'pull'], absent: [{ id: 'hunt', reason: 'Not here' }] })).toBe(true);
    expect(parse({ available: ['unknown'] })).toBe(false);
    expect(parse({ available: ['hunt'], absent: [{ id: 'hunt', reason: 'Not here' }] })).toBe(false);
    expect(parse({ available: [], absent: [{ id: 'hunt', reason: '' }] })).toBe(false);
  });

  it('requires story campaigns and story-only decks to be paired', () => {
    const deck: Deck = { id: 'park', name: 'Park', near: 'town', region: 'france', about: 'a', source: 'https://example.com', checked: '2026-01-01',
      lands: [{ land: 'woods', setbacks: ['blight'] }], species: ['bird_a'], map_spot: [0, 0], state: 'published' };
    const step = { id: 'first', season: 's', name: 'n', icon: 'i', place: 'park', chapter: 1, before: 'b', after: 'a' };
    const campaign = { id: 'c', name: 'n', about: 'a', end: 'e', steps: [step] };
    const errors = (story: boolean, only: boolean) => errorsOf([a], [{
      ...pack('p', 'france', ['bird_a'], [{ ...deck, ...(only && { campaign_only: true as const }) }]),
      campaigns: [{ ...campaign, ...(story && { story: true as const }) }],
    }]);
    expect(errors(true, false).some(e => e.includes('must be used together'))).toBe(true);
    expect(errors(false, true).some(e => e.includes('must be used together'))).toBe(true);
    expect(errors(true, true).some(e => e.includes('must be used together'))).toBe(false);
    expect(errors(false, false).some(e => e.includes('must be used together'))).toBe(false);
  });
  it('refuses a type of land that is unknown, and a change that cannot begin there', () => {
    const deck = (land: object) => ({ id: 'park', name: 'Park', near: 'town', region: 'france', about: 'a', source: 'https://example.com', checked: '2026-01-01',
      state: 'published', lands: [{ land: 'meadow', setbacks: ['blight'], ...land }], species: ['bird_a'], map_spot: [0, 0] });
    expect(DeckSchema.safeParse(deck({ begins_as: 'meadow', changes: ['grows_up', 'mown'] })).error?.issues).toBeUndefined();
    expect(DeckSchema.safeParse(deck({ begins_as: 'moor' })).success).toBe(false);
    expect(DeckSchema.safeParse(deck({ begins_as: 'meadow', changes: ['burns'] })).success).toBe(false);
    const errors = (land: object) => errorsOf([a, b], [pack('p', 'france', ['bird_a', 'bird_b'], [DeckSchema.parse(deck(land))])]).join();
    // Mowing back begins from what grew up, so it counts once growing up is there
    expect(errors({ begins_as: 'meadow', changes: ['mown', 'grows_up'] })).not.toContain('can never be');
    expect(errors({ begins_as: 'meadow', changes: ['mown'] })).toContain('meadow can never be a type that "mown" begins from');
    expect(errors({ changes: ['mown'] })).toContain('not what it begins as');
    expect(errors({ begins_as: 'pond', wood: 'mixed' })).toContain('never becomes one');
  });
  it('can have the life of another deck, but not of one that borrows itself or is elsewhere', () => {
    const deck = (id: string, more: object) => DeckSchema.parse({ id, name: id, near: 'town', region: 'france', about: 'a', source: 'https://example.com', checked: '2026-01-01',
      lands: [{ land: 'woods', setbacks: ['blight'] }], map_spot: [id.length, 0], state: 'published', ...more });
    const park = deck('park', { species: ['bird_a', 'bird_b'] });
    const errors = (...decks: Deck[]) => errorsOf([a, b], [pack('p', 'france', ['bird_a', 'bird_b'], fillDecks(decks))]).filter(e => e.includes('the life of'));
    expect(fillDecks([deck('woods', { life_of: 'park' }), park])[0].species).toEqual(park.species);
    expect(errors(park, deck('woods', { life_of: 'park' }))).toEqual([]);
    expect(errors(park, deck('woods', { life_of: 'park' }), deck('meadow', { life_of: 'woods' }))).toHaveLength(1);
    expect(errors(park, deck('woods', { life_of: 'park', region: 'florida' }))).toHaveLength(1);
    expect(errors(park, deck('woods', { life_of: 'nowhere' }))).toHaveLength(1);
    expect(() => deck('woods', {})).toThrow(/List the species/);
  });
  it('have one start on one land on the map, where they say so', () => {
    const deck = (start: object, on_map: string) => DeckSchema.parse({ id: 'park', name: 'Park', near: 'town', region: 'france', about: 'a', source: 'https://example.com', checked: '2026-01-01',
      lands: [{ land: 'woods', setbacks: ['blight'] }, { land: 'creek', setbacks: ['flood'] }], species: ['bird_a'], map_spot: [0, 0], state: 'published',
      starts: [{ id: 'flood', name: 'F', icon: 'f', about: 'a', source: 'https://example.com', job: 'j', goal: 'bank', species: ['bird_a'], ...start }], on_map: { name: 'Lower park', start: on_map } });
    const errors = (...of: Parameters<typeof deck>) => errorsOf([a, b], [pack('p', 'france', ['bird_a', 'bird_b'], [deck(...of)])]).filter(e => e.includes('on the map')).join();
    expect(errors({ land: 'creek' }, 'flood')).toBe('');
    expect(errors({ land: 'creek' }, 'deer')).toContain('not one of its starts');
    expect(errors({}, 'flood')).toContain('must name one land');
  });
  it('requires a publication state and a note for unfinished decks', () => {
    const deck = { id: 'park', name: 'Park', near: 'town', region: 'france', about: 'a', source: 'https://example.com', checked: '2026-01-01',
      lands: [{ land: 'woods', setbacks: ['blight'] }], species: ['bird_a'], map_spot: [0, 0] };
    expect(DeckSchema.safeParse({ ...deck, state: 'published' }).success).toBe(true);
    expect(DeckSchema.safeParse(deck).success).toBe(false);
    expect(DeckSchema.safeParse({ ...deck, state: 'development' }).success).toBe(false);
    expect(DeckSchema.safeParse({ ...deck, state: 'development', missing: 'No paths yet' }).success).toBe(true);
  });
  const withDeck = (region: Region, species: string[], grazer = 'bird_a') => errorsOf([a, b], [pack('p', 'france', ['bird_a', 'bird_b'], [{
    id: 'park', name: 'Park', near: 'town', region, about: 'a', source: 'https://example.com', checked: '2026-01-01',
    lands: [{ land: 'woods', setbacks: ['blight'] }], grazer, species, state: 'published', map_spot: [0, 0],
  }])]);

  it('are linked by paths that lead somewhere', () => {
    const path = (between: [string, string]) => errorsOf([a, b], [{ ...pack('p', 'france', ['bird_a', 'bird_b']), paths: [{ between, by: ['air'], about: 'a' }] }]);
    expect(path(['park', 'park'])[0]).toContain('links a place to itself');
    expect(path(['park', 'wood']).join()).toContain('there is no deck wood');
  });

  it('can all be opened, starting from those to begin with', () => {
    const deck = (id: string, place?: string): Deck => ({
      id, name: id, near: 'town', region: 'france', about: 'a', source: 'https://example.com', checked: '2026-01-01',
      lands: [{ land: 'woods', setbacks: ['blight'] }], grazer: 'bird_a', species: ['bird_a'], state: 'published', map_spot: [id.length, 0],
      ...(place && { waits_for: [{ place, what: 'chapter_2' as const, about: 'a' }] }),
    });
    const errors = (...decks: Deck[]) => errorsOf([a, b], [pack('p', 'france', ['bird_a', 'bird_b'], decks)]).filter(e => e.includes('nothing on its map can open it'));
    expect(errors(deck('park'), deck('woods', 'park'), deck('meadow', 'woods'))).toEqual([]);
    expect(errors(deck('park'), deck('woods', 'meadow'), deck('meadow', 'woods'))).toHaveLength(2);
  });

  it('are on a line only where a path links each two stops', () => {
    const lines = [{ name: 'L', about: 'a', stops: ['park', 'wood'] }];
    expect(errorsOf([a, b], [{ ...pack('p', 'france', ['bird_a', 'bird_b']), lines }]).join()).toContain('no path links park and wood');
  });

  it('are played in a campaign one chapter at a time, and only earlier choices count', () => {
    const step = { id: 'a', season: 's', name: 'n', icon: 'i', place: 'park', chapter: 1, before: 'b', after: 'a' };
    const errors = (...steps: object[]) => errorsOf([a, b], [{ ...pack('p', 'france', ['bird_a', 'bird_b']), campaigns: [{ id: 'c', name: 'n', about: 'a', end: 'e', steps: steps as never }] }]).join();
    expect(errors(step)).toContain('there is no deck park');
    expect(errors(step, { ...step, id: 'b' })).toContain('chapter 2 comes next there');
    expect(errors({ ...step, events: [{ event: 'crew', if: 'later', about: 'a' }] })).toContain("depends on later, which can't have been chosen yet");
    expect(errors({ ...step, events: [{ event: 'crew', if: 'dam_holds', about: 'a' }] })).not.toContain('depends on');
  });

  it('list species of their guide, once each, with the grazer among them', () => {
    expect(withDeck('france', ['bird_a'])).toEqual([]);
    expect(withDeck('florida', ['bird_a'])[0]).toContain('must be in the same pack as its guide');
    expect(withDeck('france', ['bird_a', 'bird_c'])[0]).toContain('bird_c is not in the france guide');
    expect(withDeck('france', ['bird_a', 'bird_a'])[0]).toContain('twice');
    expect(withDeck('france', ['bird_a'], 'bird_b')[0]).toContain('grazer');
  });
});

describe('bundlePack', () => {
  it('fills a guide in with what is usual, and takes along only what it uses', () => {
    const usual = taxon('bird_b', 'Bus cus', { habitat: ['forest'], season: ['summer'] });
    const { taxa, data } = bundlePack(pack('p', 'france', [{ id: 'bird_b', season: ['winter'] }]), [a, usual], [eats('bird_a', 'bird_b', ['florida'])]);
    expect(taxa).toEqual([{ id: 'bird_b', common_name: 'bird_b', latin_name: 'Bus cus', form: 'songbird' }]);
    expect(data.occurrences).toEqual([{ taxon_id: 'bird_b', region: 'france', functional_description: 'x', habitat: ['forest'], season: ['winter'] }]);
    expect(data.interactions).toEqual([]);
  });
});
