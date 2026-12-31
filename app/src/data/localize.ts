/**
 * Puts a pack's texts in the language the reader chose, once, before it is joined. Everything after this
 * sees plain strings, so only this file knows that a text can have two languages.
 */
import type { BundledPack, CommonName, Interaction, Text } from '../../../pack-tools/lib/schema';
import type { Language } from '../../../pack-tools/lib/vocabulary';
import type { Campaign, Occurrence, PackDeck, Planned, Relation, Taxon } from '../types';

export interface LocalPack {
  taxa: Taxon[];
  data: Omit<BundledPack['data'], 'occurrences' | 'taxonomic_groups' | 'interactions' | 'relations' | 'decks' | 'planned' | 'campaigns'> & {
    campaigns: Campaign[];
    decks: PackDeck[];
    planned: Planned[];
    occurrences: Occurrence[];
    taxonomic_groups: { id: string; label: string; common_traits: string; region: string }[];
    interactions: (Omit<Interaction, 'notes'> & { notes: string })[];
    relations: Relation[];
  };
}

/** The text in the reader's language, or in English where it isn't translated yet */
function textIn(text: Text, language: Language): string {
  return typeof text === 'string' ? text : text[language] ?? text.en;
}

/** Keeps every name, for search and "also called", and marks which one to show */
function nameIn(name: CommonName, language: Language): CommonName {
  return typeof name === 'string' || language === 'en' || !name[language] ? name : { ...name, shown: language };
}

export function localizePack({ taxa, data }: BundledPack, language: Language): LocalPack {
  const say = (text: Text) => textIn(text, language);
  const realIn = (real: BundledPack['data']['decks'][number]['real']) =>
    real && { ...(real.fictional !== undefined && { fictional: real.fictional }), facts: real.facts.map(say), links: real.links.map(l => ({ title: say(l.title), url: l.url })) };
  const researchIn = (research: BundledPack['data']['decks'][number]['research']) => research && { ...research, says: say(research.says) };
  return {
    taxa: taxa.map(({ short_name, ...taxon }) => {
      // An English short name says less to a French reader than the full French one
      const isTranslated = language === 'en' || (typeof short_name === 'object' && short_name[language]);
      const hasName = typeof taxon.common_name === 'object' && taxon.common_name[language];
      return {
        ...taxon,
        common_name: nameIn(taxon.common_name, language),
        ...(short_name && (isTranslated || !hasName) && { short_name: say(short_name) }),
        // The build has already moved how it lives to the occurrences
      } as Taxon;
    }),
    data: {
      ...data,
      occurrences: data.occurrences.map(({ keystone_description, life_stages, ...o }) => ({
        ...o,
        functional_description: say(o.functional_description),
        ...(keystone_description && { keystone_description: say(keystone_description) }),
        ...(life_stages && { life_stages: life_stages.map(s => ({ ...s, name: say(s.name), description: say(s.description) })) }),
      })),
      taxonomic_groups: data.taxonomic_groups.map(g => ({ id: g.id, region: g.region, label: say(g.label), common_traits: say(g.common_traits) })),
      interactions: data.interactions.map(i => ({ ...i, notes: say(i.notes) })),
      decks: data.decks.map(d => ({ ...d, name: say(d.name), near: say(d.near), missing: d.missing && say(d.missing), in_short: d.in_short && say(d.in_short), about: say(d.about), real: realIn(d.real), research: researchIn(d.research) })),
      campaigns: data.campaigns.map(c => ({ ...c, steps: c.steps.map(s => ({
        ...s, season: say(s.season), name: say(s.name), before: say(s.before), after: say(s.after),
      })) })),
      planned: (data.planned ?? []).map(p => ({ ...p, name: say(p.name), about: say(p.about), real: realIn(p.real), research: researchIn(p.research) })),
      relations: data.relations.map(r => ({ ...r, notes: say(r.notes) })),
    },
  };
}
