/**
 * Does the data still agree with the outside world? The parts of cli/check-online.ts that need no network:
 * reading a page, finding a quote in it, and judging what GBIF, iNaturalist and Wikipedia answer.
 */
import { load } from 'cheerio';
import type { Dataset } from './dataset.js';
import type { Evidence, Taxon } from './schema.js';
import type { Region } from './vocabulary.js';

export interface Claim { what: string; evidence: Evidence }

/** Every source in the data, with the claim it is for */
export function claimsOf({ taxa, interactions, packs }: Pick<Dataset, 'taxa' | 'interactions' | 'packs'>): Claim[] {
  const one = (what: string, evidence?: Evidence): Claim[] => (evidence ? [{ what, evidence }] : []);
  return [
    ...packs.flatMap(({ pack }) => pack.decks.flatMap(d => Object.entries(d.settlement?.plankton ?? {})
      .map(([id, evidence]) => ({ what: id + ' filters plankton', evidence })))),
    ...interactions.flatMap(i => (i.evidence ?? []).map(evidence => ({ what: `${i.source} ${i.verb} ${i.targets.join(', ')}`, evidence }))),
    ...taxa.flatMap(t => [...one(`${t.id} nest_boxes`, t.nest_boxes), ...one(`${t.id} outbreaks`, t.outbreaks), ...one(`${t.id} only_slowed`, t.only_slowed), ...one(`${t.id} eats_seedlings`, t.eats_seedlings)]),
    ...packs.flatMap(({ pack }) => pack.guides.flatMap(g => g.species.flatMap(s => [
      ...one(`${s.id} deer_damage`, s.deer_damage),
      ...one(`${s.id} soil`, s.soil?.evidence),
      ...one(`${s.id} shade`, s.shade?.evidence),
      ...one(`${s.id} root_depth`, s.root_depth?.evidence),
    ]))),
  ];
}

/** Letters and digits only, so that spacing, dashes, quote marks and footnotes like [12] make no difference */
export const normalise = (text: string) => text.replace(/\[[^\][]{1,20}\]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

/** The words of a web page */
export function wordsOf(html: string): string {
  const $ = load(html);
  $('script, style, sup.reference').remove();
  return $.root().text();
}

/** Some sites answer a script with a line such as "Request unsuccessful" instead of the page, and call it a success */
export const isBlockMessage = (text: string) =>
  text.length < 3000 && /incapsula|captcha|access denied|are you a robot|enable javascript/i.test(text);
export const isBlocked = (text: string) => normalise(text).length < 150 || isBlockMessage(text);

/** Is the quote there, word for word? An ellipsis stands for words left out. */
export function hasQuote(page: string, quote: string): boolean {
  const text = normalise(page);
  const parts = quote.split(/\.\.\.|…/).map(normalise).filter(Boolean);
  return parts.length > 0 && parts.every(part => text.includes(part));
}

/** False for wider groups such as "Solidago spp." or "Lepidoptera order", which no name check fits. */
export const isSpeciesName = (latinName: string) =>
  latinName.includes(' ') && !/ (spp?\.?|species|family|order|class|phylum)$/i.test(latinName) && !latinName.includes('(');

/** What an ID says the species is, in GBIF's words */
const KIND: Record<string, { rank: 'class' | 'kingdom'; names: string[] }> = {
  bird: { rank: 'class', names: ['Aves'] },
  mammal: { rank: 'class', names: ['Mammalia'] },
  amphibian: { rank: 'class', names: ['Amphibia'] },
  reptile: { rank: 'class', names: ['Squamata', 'Testudines', 'Crocodylia', 'Reptilia'] },
  plant: { rank: 'kingdom', names: ['Plantae'] },
  fungus: { rank: 'kingdom', names: ['Fungi'] },
  insect: { rank: 'kingdom', names: ['Animalia'] },
  invertebrate: { rank: 'kingdom', names: ['Animalia'] },
  fish: { rank: 'kingdom', names: ['Animalia'] },
};

export interface GbifMatch { matchType?: string; rank?: string; status?: string; species?: string; canonicalName?: string; class?: string; kingdom?: string }

/**
 * Names on which GBIF and we differ, looked at by hand, so that the check stays quiet about them.
 * GBIF follows one list, and name changes reach it late. Take a name out to have it checked again.
 */
export const NAMES_LOOKED_AT: Record<string, string> = {
  ...Object.fromEntries([
    'Circus hudsonius', 'Astur cooperii', 'Corthylio calendula', 'Dryobates villosus', 'Neogale vison', 'Neogale frenata',
    'Micropterus nigricans', 'Cervus canadensis',
  ].map(name => [name, 'newer than, or split from, the name GBIF has'])),
  ...Object.fromEntries([
    'Hyla gratiosa', 'Hyla cinerea', 'Hyla squirella', 'Rana capito', 'Rana sylvatica', 'Spartina patens', 'Spartina alterniflora',
    'Ammophila breviligulata', 'Eurytides marcellus', 'Callophrys hesseli', 'Pseudemys suwanniensis', 'Canis familiaris',
  ].map(name => [name, 'both names are in use'])),
  ...Object.fromEntries(['Malacosoma americanum', 'Erethizon dorsatum', 'Aspidoscelis sexlineata'].map(name => [name, 'only the ending differs'])),
  ...Object.fromEntries(['Acris gryllus dorsalis', 'Puma concolor cougar'].map(name => [name, 'a subspecies'])),
};

export interface Finding { level: 'error' | 'warning' | 'unavailable'; text: string }

export function summarizeFindings(findings: Finding[]) {
  return {
    wrong: findings.filter(f => f.level === 'error').length,
    review: findings.filter(f => f.level === 'warning').length,
    unavailable: findings.filter(f => f.level === 'unavailable').length,
  };
}

/**
 * Does the run fail? Some sites always shut out scripts, so one refused page is only reported.
 * A check that broke off has looked at too little to pass.
 */
export function hasFailed({ wrong, review, unavailable }: ReturnType<typeof summarizeFindings>, { isUnfinished = false, isStrict = false } = {}): boolean {
  return wrong > 0 || isUnfinished || (isStrict && review + unavailable > 0);
}

export function judgeName(taxon: Pick<Taxon, 'id' | 'latin_name'> & Partial<Pick<Taxon, 'form'>>, match: GbifMatch): Finding | null {
  const at = `${taxon.id} "${taxon.latin_name}"`;
  if (taxon.latin_name in NAMES_LOOKED_AT) return null;
  if (match.matchType === 'FUZZY') return { level: 'warning', text: `${at}: GBIF spells it "${match.canonicalName}"` };
  if (match.matchType !== 'EXACT') return { level: 'warning', text: `${at}: GBIF knows no such species. Look it up: it may be wrong, or very new` };
  const kind = KIND[taxon.id.split('_')[0]];
  const found = kind && match[kind.rank];
  // The catalog groups seaweeds with plants for play. GBIF puts brown algae in Chromista.
  const brownAlga = taxon.form === 'algae' && found === 'Chromista' && match.class === 'Phaeophyceae';
  if (found && !brownAlga && !kind.names.includes(found)) return { level: 'error', text: `${at}: GBIF says it belongs to ${found}` };
  if (match.status === 'SYNONYM') return { level: 'warning', text: `${at}: GBIF now calls it "${match.species}"` };
  return null;
}

/** The iNaturalist places that make up a region */
export const PLACES: Partial<Record<Region, number[]>> = {
  northeast_pa: [42],
  maryland_to_maine: [39, 4, 51, 49, 48, 8, 2, 47, 41, 17],
  florida: [21],
  france: [6753],
};

/** The IUCN status in the source of a Wikipedia page. Null when it gives none, or that of another system. */
export function iucnIn(wikitext: string): string | null {
  const field = (name: string) => new RegExp(`\\|\\s*${name}\\s*=\\s*([^|\\n<{]*)`).exec(wikitext)?.[1].trim();
  return /^IUCN/i.test(field('status_system') ?? '') ? (field('status')?.toUpperCase() || null) : null;
}
