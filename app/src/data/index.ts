import type { BundledPack, PackMetadata } from '../../../pack-tools/lib/schema';
import { categoryOf } from '../../../pack-tools/lib/interactions';
import type { Language } from '../../../pack-tools/lib/vocabulary';
import { localizePack, type LocalPack } from './localize';
import type { Campaign, Deck, Line, Path, Occurrence, Planned, Relation, Species, Symbiosis, Taxon } from '../types';

/** Entry in manifest.json — metadata + counts, no species data. */
export interface PackManifestEntry extends PackMetadata {
  /** Size of the download */
  bytes?: number;
  speciesCount: number;
  groupCount: number;
  interactionCount: number;
  relationsCount: number;
}

export type LoadedPack = BundledPack;

export interface DatasetIndexes {
  species: Species[];
  taxonomicGroups: Species[];
  symbiosis: Symbiosis[];
  taxonomicGroupIds: Set<string>;
  speciesById: Map<string, Species>;
  symbiosisBySpeciesId: Map<string, Symbiosis[]>;
  relationsBySpeciesId: Map<string, Relation[]>;
  /** Retired ID → current ID */
  currentIdByAlias: Map<string, string>;
  /** Where a game can be set */
  decks: Deck[];
  /** Decks reserved for the story campaign */
  storyDecks: Deck[];
  /** Which places a player's patches can connect */
  paths: Path[];
  /** Stories told by places one after another */
  lines: Line[];
  /** Places that are not a game yet */
  planned: Planned[];
  /** Missions one after another, in several places */
  campaigns: Campaign[];
  storyCampaigns: Campaign[];
}

/** One species from a taxon and every place it occurs. The first occurrence is the default view. */
function joinSpecies(taxon: Taxon, occurrences: Occurrence[]): Species {
  const local: Partial<Occurrence> = { ...occurrences[0] };
  delete local.taxon_id;
  return { ...taxon, ...(local as Omit<Occurrence, 'taxon_id'>), occurrences };
}

/** Groups ("Oaks") are shown alongside species, so give them the same shape. */
function groupAsSpecies(group: LocalPack['data']['taxonomic_groups'][number], members: Species[], region: string): Species {
  const forms = members.map(m => m.form);
  const commonest = [...new Set(forms)].sort(
    (a, b) => forms.filter(f => f === b).length - forms.filter(f => f === a).length,
  )[0];
  return {
    id: group.id,
    common_name: group.label,
    form: commonest ?? 'group',
    functional_description: group.common_traits,
    region,
  };
}

function pushTo<T>(map: Map<string, T[]>, key: string, value: T) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

/**
 * Join the enabled packs into one dataset. A species found in several packs becomes a single
 * entry with several occurrences, and an interaction recorded in several regions appears once.
 * Species texts come in `language`, and in English where there is no translation.
 */
export function buildIndexes(loaded: LoadedPack[], language: Language = 'en'): DatasetIndexes {
  const packs = loaded.map(pack => localizePack(pack, language));
  const taxa = new Map<string, Taxon>();
  const occurrences = new Map<string, Occurrence[]>();
  for (const pack of packs) {
    for (const taxon of pack.taxa) taxa.set(taxon.id, taxon);
    for (const occurrence of pack.data.occurrences) pushTo(occurrences, occurrence.taxon_id, occurrence);
  }

  const species: Species[] = [];
  const currentIdByAlias = new Map<string, string>();
  for (const [id, found] of occurrences) {
    const taxon = taxa.get(id);
    if (!taxon) continue; // The build guarantees this; a stale cached pack might not.
    species.push(joinSpecies(taxon, found));
    for (const alias of taxon.aliases ?? []) currentIdByAlias.set(alias, id);
  }

  const taxonomicGroups = packs.flatMap(pack =>
    pack.data.taxonomic_groups.map(group =>
      groupAsSpecies(
        group,
        species.filter(s => s.taxonomic_group === group.id),
        group.region,
      ),
    ),
  );

  const interactions = new Map<string, Symbiosis>();
  for (const pack of packs) {
    for (const interaction of pack.data.interactions) {
      const key = [interaction.verb, interaction.source, ...[...interaction.targets].sort()].join('|');
      const existing = interactions.get(key);
      if (existing) {
        existing.regions = [...new Set([...(existing.regions ?? []), ...interaction.regions])];
      } else {
        interactions.set(key, { ...interaction, type: categoryOf(interaction.verb) });
      }
    }
  }
  const symbiosis = [...interactions.values()];

  const symbiosisBySpeciesId = new Map<string, Symbiosis[]>();
  for (const sym of symbiosis) {
    for (const id of [sym.source, ...sym.targets]) pushTo(symbiosisBySpeciesId, id, sym);
  }
  const relationsBySpeciesId = new Map<string, Relation[]>();
  for (const relation of packs.flatMap(p => p.data.relations)) {
    for (const id of relation.members) pushTo(relationsBySpeciesId, id, relation);
  }

  const decks: Deck[] = packs.flatMap(p => p.data.decks.map(d =>
    d.map_region ? { ...d, guide: d.region, region: d.map_region } : d));
  const storyIds = new Set(decks.filter(d => d.campaign_only).map(d => d.id));
  const paths = packs.flatMap(p => p.data.paths ?? []).filter(p => !p.between.some(id => storyIds.has(id)));
  /** The blocked streams that can be opened from a place: those that lead from it to another */
  const opensFrom = (id: string) => paths.flatMap(({ between, opens, once_opened }) => {
    const stream = opens ?? once_opened;
    const to = stream && stream.to !== id && between.includes(id) ? decks.find(d => d.id === stream.to) : undefined;
    return to ? [{ to: to.id, name: to.name, what: stream!.what, ladder: !opens || !!opens.ladder, ...(!opens && { isRetired: true }), ...(opens?.retired_from && { retiredFrom: opens.retired_from }) }] : [];
  });

  /** The roads a corridor can cross from a place. It can be made from either side */
  const roadsFrom = (id: string) => paths.flatMap(({ between, road, is_past }) => {
    const to = road && between.includes(id) ? decks.find(d => d.id === between.find(other => other !== id)) : undefined;
    return to ? [{ to: to.id, name: to.name, what: road!.what, ...(is_past && { isRetired: true }) }] : [];
  });

  const mappedDecks = decks.map(d => {
    const opens = [...opensFrom(d.id), ...(d.barriers ?? []).map(b => ({
      to: `${d.id}|${b.id}`, name: d.name, what: b.what, ladder: false, fromRules: b.from_rules, local: { effect: b.effect, source: b.source },
    }))];
    return { ...d, ...(opens.length > 0 && { opens }), ...(roadsFrom(d.id).length > 0 && { roads: roadsFrom(d.id) }) };
  });
  const campaigns = packs.flatMap(p => p.data.campaigns ?? []);
  return {
    species,
    taxonomicGroups,
    symbiosis,
    taxonomicGroupIds: new Set(taxonomicGroups.map(g => g.id)),
    speciesById: new Map([...species, ...taxonomicGroups].map(s => [s.id, s])),
    symbiosisBySpeciesId,
    relationsBySpeciesId,
    currentIdByAlias,
    decks: mappedDecks.filter(d => !d.campaign_only),
    storyDecks: mappedDecks.filter(d => d.campaign_only),
    paths,
    lines: packs.flatMap(p => p.data.lines ?? []).filter(line => !line.stops.some(id => storyIds.has(id))),
    planned: packs.flatMap(p => p.data.planned),
    campaigns: campaigns.filter(c => !c.story),
    storyCampaigns: campaigns.filter(c => c.story),
  };
}
