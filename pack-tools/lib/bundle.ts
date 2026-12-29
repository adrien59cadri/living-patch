/** Joins a pack with the catalogue. No file access, so the build and the app's tests share it. */
import type { BundledPack, Deck, Guide, GuideSpecies, Interaction, Occurrence, Pack, Taxon } from './schema.js';

/** Written on the taxon when usual, and on the guide entry where it differs */
export const LIVING = ['functional_description', 'habitat', 'behavior', 'season', 'active_months', 'life_stages'] as const;

/** A guide entry, filled in with what is usual for the species. */
export function occurrenceOf(entry: GuideSpecies, taxon: Taxon | undefined, region: Guide['region']): Occurrence {
  const { id, ...local } = entry;
  const usual = Object.fromEntries(LIVING.filter(k => taxon?.[k] !== undefined).map(k => [k, taxon![k]]));
  return { taxon_id: id, region, ...usual, ...local } as Occurrence;
}

/** Fills in the species of places that have the life of another. Those that can't be filled in stay empty, for the checks to find */
export const fillDecks = (decks: Deck[]): Deck[] =>
  decks.map(d => (d.life_of ? { ...d, species: decks.find(o => o.id === d.life_of && !o.life_of)?.species ?? [] } : d));

/** The self-contained file the app downloads. */
export function bundlePack(pack: Pack, taxa: Taxon[], interactions: Interaction[]): BundledPack {
  const taxonById = new Map(taxa.map(t => [t.id, t]));
  const guides = pack.guides ?? [];
  const occurrences = guides.flatMap(g => g.species.map(entry => occurrenceOf(entry, taxonById.get(entry.id), g.region)));
  const used = new Set(occurrences.map(o => o.taxon_id));
  const here = new Set<string>(guides.map(g => g.region));
  return {
    metadata: pack.metadata,
    // What is usual is already in the occurrences
    taxa: taxa.filter(t => used.has(t.id)).map(t => {
      const taxon = { ...t };
      for (const key of LIVING) delete taxon[key];
      return taxon;
    }),
    data: {
      occurrences,
      taxonomic_groups: guides.flatMap(g => (g.taxonomic_groups ?? []).map(group => ({ ...group, region: g.region }))),
      interactions: interactions
        .map(i => ({ ...i, regions: i.regions.filter(r => here.has(r)) as Interaction['regions'] }))
        .filter(i => i.regions.length > 0),
      relations: guides.flatMap(g => g.relations ?? []),
      decks: fillDecks(pack.decks ?? []),
      paths: pack.paths ?? [],
      lines: pack.lines ?? [],
      planned: pack.planned ?? [],
      campaigns: pack.campaigns ?? [],
    },
  };
}
