import { createHash } from 'node:crypto';
import { z } from 'zod';
import type { Dataset } from './dataset.js';
import type { Interaction, Taxon } from './schema.js';

export const ELTON_VERSION = '1.0 (figshare 3559887 v1)';
export const ELTON_LICENSE = 'CC0-1.0';

// GBIF Backbone matches, checked 2026-12-29.
const OLD_NAMES: Record<string, string> = {
  'Dryobates pubescens': 'Picoides pubescens',
  'Setophaga coronata': 'Dendroica coronata',
};

const HOSTS_NAMES: Record<string, string> = {
  'Lon zabulon': 'Poanes zabulon',
  'Malacosoma americanum': 'Malacosoma americana',
};

type Diet = NonNullable<Taxon['diet']>[number];

const FOODS: { column: string; label: string; diets: Diet[] }[] = [
  { column: 'Diet-Inv', label: 'invertebrates', diets: ['invertivore', 'insectivore'] },
  { column: 'Diet-Vend', label: 'endothermic vertebrates', diets: [] },
  { column: 'Diet-Vect', label: 'ectothermic vertebrates', diets: [] },
  { column: 'Diet-Vfish', label: 'fish', diets: ['piscivore'] },
  { column: 'Diet-Vunk', label: 'other vertebrates', diets: [] },
  { column: 'Diet-Scav', label: 'carrion, refuse or discards', diets: ['scavenger'] },
  { column: 'Diet-Fruit', label: 'fruit', diets: ['frugivore'] },
  { column: 'Diet-Nect', label: 'nectar, pollen or plant exudates', diets: ['nectarivore', 'pollen_eater', 'sap_feeder'] },
  { column: 'Diet-Seed', label: 'seeds, grains, nuts or spores', diets: ['granivore'] },
  { column: 'Diet-PlantO', label: 'other plant material', diets: ['herbivore'] },
];

export type TableRow = Record<string, string>;

/** Parse quoted delimited text, including delimiters and newlines inside fields. */
export function parseDelimited(text: string, delimiter: '\t' | ','): TableRow[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { value += '"'; i++; }
      else if (c === '"') quoted = false;
      else value += c;
    } else if (c === '"' && value === '') quoted = true;
    else if (c === delimiter) { row.push(value); value = ''; }
    else if (c === '\n') { row.push(value.replace(/\r$/, '')); rows.push(row); row = []; value = ''; }
    else value += c;
  }
  if (quoted) throw new Error('Unclosed quoted field');
  if (value || row.length) { row.push(value.replace(/\r$/, '')); rows.push(row); }
  const header = rows.shift();
  while (header?.length && header[header.length - 1] === '') header.pop();
  if (!header?.length || new Set(header).size !== header.length) throw new Error('Invalid table header');
  return rows.filter(r => r.some(Boolean)).map((r, index) => {
    while (r.length > header.length && r[r.length - 1] === '') r.pop();
    if (r.length !== header.length) throw new Error(`Table row ${index + 2}: expected ${header.length} fields, got ${r.length}`);
    return Object.fromEntries(header.map((h, i) => [h, r[i]]));
  });
}

export const parseTsv = (text: string): TableRow[] => parseDelimited(text, '\t');

export function checksum(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

type EltonInput = { kind: 'bird' | 'mammal'; data: string; sources: string };
type Suggestion = {
  deck: string;
  animal: string;
  scientificName: string;
  matchedName: string;
  food: string;
  share: number;
  foodSpeciesInDeck: number;
  comparison: 'agrees' | 'missing here';
  certainty: string;
  sourceStatus: 'identified' | 'not specified' | 'interpolated';
  originalSources: string[];
  dataset: string;
  version: string;
};

const EATING = new Set(['eats', 'eats_plant', 'eats_seeds', 'eats_fruit', 'sips_nectar', 'drinks_sap', 'raises_young_on']);

function foodCount(dataset: Dataset, animal: Taxon, present: Taxon[], region: Interaction['regions'][number]): number {
  const foodIds = new Set<string>();
  for (const link of dataset.interactions) {
    if (link.source !== animal.id || !link.regions.includes(region) || !EATING.has(link.verb)) continue;
    for (const target of link.targets) {
      for (const candidate of present) {
        if (candidate.id === target || candidate.taxonomic_group === target) foodIds.add(candidate.id);
      }
    }
  }
  return foodIds.size;
}

export function suggestElton(dataset: Dataset, inputs: EltonInput[], deckId?: string) {
  const indexed = new Map<string, { row: TableRow; references: Map<string, string> }>();
  const availableKinds = new Set<string>();
  let unidentifiedRows = 0;
  for (const input of inputs) {
    availableKinds.add(input.kind);
    const refs = parseTsv(input.sources);
    if (!refs.length || !('Ref_ID' in refs[0]) || !('Full Reference' in refs[0])) {
      throw new Error(`Invalid ${input.kind} reference file`);
    }
    const references = new Map(refs.map(r => [r.Ref_ID, r['Full Reference']]));
    const rows = parseTsv(input.data);
    if (!rows.length || !['Scientific', 'Diet-Source', 'Diet-Certainty', ...FOODS.map(f => f.column)].every(k => k in rows[0])) {
      throw new Error(`Invalid ${input.kind} EltonTraits file`);
    }
    for (const row of rows) {
      if (!row.Scientific.trim()) { unidentifiedRows++; continue; }
      const key = `${input.kind}:${row.Scientific.toLowerCase()}`;
      if (indexed.has(key)) throw new Error(`Duplicate EltonTraits name: ${row.Scientific}`);
      indexed.set(key, { row, references });
    }
  }
  const decks = dataset.packs.flatMap(({ pack }) => pack.decks).filter(d => !deckId || d.id === deckId);
  if (deckId && !decks.length) throw new Error(`Unknown deck: ${deckId}`);
  const taxa = new Map(dataset.taxa.map(t => [t.id, t]));
  const suggestions: Suggestion[] = [];
  const notFound = new Set<string>();
  const unavailable = new Set<string>();
  for (const deck of decks) {
    const present = deck.species.map(id => taxa.get(id)).filter((t): t is Taxon => !!t);
    for (const animal of present.filter(t => t.id.startsWith('bird_') || t.id.startsWith('mammal_'))) {
      const kind = animal.id.startsWith('bird_') ? 'bird' : 'mammal';
      if (!availableKinds.has(kind)) { unavailable.add(animal.latin_name); continue; }
      const matchName = OLD_NAMES[animal.latin_name] ?? animal.latin_name;
      const match = indexed.get(`${kind}:${matchName.toLowerCase()}`);
      if (!match) { notFound.add(animal.latin_name); continue; }
      const foodSpeciesInDeck = foodCount(dataset, animal, present, deck.region);
      const sourceIds = match.row['Diet-Source'].match(/Ref_\d+/g) ?? [];
      const originalSources = sourceIds.map(id => {
        const source = match.references.get(id);
        if (!source) throw new Error(`Missing reference ${id} for ${match.row.Scientific}`);
        return `${id}: ${source}`;
      });
      const sourceStatus = /^D[12]$/.test(match.row['Diet-Certainty'])
        ? 'interpolated' : originalSources.length ? 'identified' : 'not specified';
      if (!originalSources.length) originalSources.push(`Not specified by dataset: ${match.row['Diet-Source'] || '(empty)'}`);
      for (const food of FOODS) {
        const raw = match.row[food.column];
        if (!/^\d+(?:\.\d+)?$/.test(raw)) throw new Error(`Invalid ${food.column} for ${match.row.Scientific}: ${raw}`);
        const share = Number(raw);
        if (share < 0 || share > 100) throw new Error(`Out-of-range ${food.column} for ${match.row.Scientific}`);
        if (!share) continue;
        suggestions.push({
          deck: deck.id, animal: animal.id, scientificName: animal.latin_name, matchedName: match.row.Scientific,
          food: food.label, share, foodSpeciesInDeck,
          comparison: food.diets.some(d => animal.diet?.includes(d)) ? 'agrees' : 'missing here',
          certainty: match.row['Diet-Certainty'], sourceStatus, originalSources, dataset: 'EltonTraits', version: ELTON_VERSION,
        });
      }
    }
  }
  suggestions.sort((a, b) => a.foodSpeciesInDeck - b.foodSpeciesInDeck
    || Number(a.comparison === 'agrees') - Number(b.comparison === 'agrees')
    || b.share - a.share || a.deck.localeCompare(b.deck) || a.animal.localeCompare(b.animal) || a.food.localeCompare(b.food));
  return { suggestions, notFound: [...notFound].sort(), unavailable: [...unavailable].sort(), unidentifiedRows };
}

export function suggestHosts(dataset: Dataset, data: string, version: string, deckId?: string) {
  const rows = parseDelimited(data, ',');
  const columns = ['HOSTS ID', 'Insect Genus', 'Insect Species', 'Insect Subspecies',
    'Hostplant Family', 'Hostplant Genus', 'Hostplant Species', 'Hostplant Subspecies/var',
    'Damage', 'Location', 'Lab Rearing'];
  if (!rows.length || !columns.every(c => c in rows[0])) throw new Error('Invalid HOSTS CSV header');
  const decks = dataset.packs.flatMap(({ pack }) => pack.decks).filter(d => !deckId || d.id === deckId);
  if (deckId && !decks.length) throw new Error(`Unknown deck: ${deckId}`);
  const taxa = new Map(dataset.taxa.map(t => [t.id, t]));
  const names = new Map(dataset.taxa.filter(t => t.id.startsWith('plant_')).map(t => [t.latin_name.toLowerCase(), t]));
  const indexed = new Map<string, TableRow[]>();
  const simpleGenus = /^[A-Z][a-z]+$/;
  const simpleSpecies = /^[a-z][a-z-]+$/;
  for (const row of rows) {
    const genus = row['Insect Genus'].trim();
    const species = row['Insect Species'].trim();
    if (!simpleGenus.test(genus) || !simpleSpecies.test(species)) continue;
    const key = `${genus} ${species}`.toLowerCase();
    const entries = indexed.get(key) ?? [];
    entries.push(row);
    indexed.set(key, entries);
  }
  const suggestions: {
    deck: string; animal: string; scientificName: string; matchedName: string;
    hostName: string; hostLevel: 'species' | 'genus' | 'family';
    hostId: string | null; hostInDeck: boolean; linkInRegion: boolean;
    comparison: 'agrees' | 'new link' | 'missing here' | 'uncertain';
    foodSpeciesInDeck: number; recordId: string; location: string; damage: string; labRearing: string;
    insectSubspecies: string; hostSubspecies: string; originalSources: string[]; sourceStatus: 'not supplied';
    dataset: string; version: string;
  }[] = [];
  const notFound = new Set<string>();
  for (const deck of decks) {
    const present = deck.species.map(id => taxa.get(id)).filter((t): t is Taxon => !!t);
    for (const insect of present.filter(t => t.id.startsWith('insect_'))) {
      const matchedName = HOSTS_NAMES[insect.latin_name] ?? insect.latin_name;
      const entries = indexed.get(matchedName.toLowerCase());
      if (!entries) {
        if (insect.form === 'moth' || insect.form === 'butterfly') notFound.add(insect.latin_name);
        continue;
      }
      const foodSpeciesInDeck = foodCount(dataset, insect, present, deck.region);
      for (const row of entries) {
        const genus = row['Hostplant Genus'].trim();
        const species = row['Hostplant Species'].trim();
        const family = row['Hostplant Family'].trim();
        const exact = simpleGenus.test(genus) && simpleSpecies.test(species);
        const hostLevel = exact ? 'species' : genus ? 'genus' : 'family';
        const hostName = genus ? [genus, species].filter(Boolean).join(' ') : family;
        if (!hostName) continue;
        const host = exact ? names.get(hostName.toLowerCase()) : undefined;
        const hostInDeck = !!host && deck.species.includes(host.id);
        const agreed = !!host && dataset.interactions.some(link =>
          link.source === insect.id && link.regions.includes(deck.region)
          && (link.verb === 'raises_young_on' || (link.verb === 'eats_plant' && (link.by === 'caterpillar' || link.by === 'larva')))
          && link.targets.some(id => id === host.id || (host.taxonomic_group && id === host.taxonomic_group)));
        const comparison = !exact ? 'uncertain' : !hostInDeck ? 'missing here' : agreed ? 'agrees' : 'new link';
        suggestions.push({
          deck: deck.id, animal: insect.id, scientificName: insect.latin_name, matchedName, hostName, hostLevel,
          hostId: host?.id ?? null, hostInDeck, linkInRegion: agreed, comparison, foodSpeciesInDeck,
          recordId: row['HOSTS ID'], location: row.Location, damage: row.Damage, labRearing: row['Lab Rearing'],
          insectSubspecies: row['Insect Subspecies'], hostSubspecies: row['Hostplant Subspecies/var'],
          originalSources: [], sourceStatus: 'not supplied', dataset: 'HOSTS', version,
        });
      }
    }
  }
  suggestions.sort((a, b) => a.foodSpeciesInDeck - b.foodSpeciesInDeck
    || Number(a.comparison !== 'new link') - Number(b.comparison !== 'new link')
    || a.deck.localeCompare(b.deck) || a.animal.localeCompare(b.animal)
    || a.hostName.localeCompare(b.hostName) || a.recordId.localeCompare(b.recordId));
  return { suggestions, notFound: [...notFound].sort(), recordsRead: rows.length };
}

const PennsylvaniaSchema = z.object({
  data: z.array(z.object({
    Sciname: z.string().min(1),
    ConceptAlt: z.string(),
    Nativity: z.enum(['Native', 'Native*', 'Introduced', 'Introduced*', 'Uncertain']),
    Family: z.string(),
    Comname: z.string(),
  })).min(1),
});

export function suggestPennsylvania(dataset: Dataset, text: string, version: string, deckId?: string) {
  const rows = PennsylvaniaSchema.parse(JSON.parse(text)).data;
  const allDecks = dataset.packs.flatMap(({ pack }) => pack.decks);
  const selected = deckId ? allDecks.filter(d => d.id === deckId) : allDecks.filter(d => d.region === 'northeast_pa');
  if (!selected.length) throw new Error(`Unknown deck: ${deckId}`);
  if (selected.some(d => d.region !== 'northeast_pa')) throw new Error('Pennsylvania checklist requires a Pennsylvania deck');
  const guide = dataset.packs.flatMap(({ pack }) => pack.guides).find(g => g.region === 'northeast_pa');
  if (!guide) throw new Error('Pennsylvania guide not found');
  const taxa = new Map(dataset.taxa.map(t => [t.id, t]));
  const names = new Map(guide.species.map(s => [s.id, s]));
  const suggestions: {
    deck: string; plant: string; scientificName: string; localNativity: 'native' | 'introduced';
    match: 'exact' | 'equivalent' | 'partial' | 'not found';
    nameComparison: 'agrees' | 'says otherwise' | 'uncertain';
    nativityComparison: 'agrees' | 'says otherwise' | 'uncertain';
    candidates: { name: string; concept: string; nativity: string; family: string }[];
    originalSources: string[]; sourceStatus: 'not supplied'; dataset: string; version: string;
  }[] = [];
  const notFound = new Set<string>();
  const normalize = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();
  for (const deck of selected) {
    for (const id of deck.species) {
      const plant = taxa.get(id);
      if (!plant || !id.startsWith('plant_')) continue;
      const local = names.get(id);
      if (!local) throw new Error(`Plant ${id} is not in the Pennsylvania guide`);
      const target = normalize(plant.latin_name);
      const exact = rows.filter(r => normalize(r.Sciname) === target);
      const equivalent = rows.filter(r => normalize(r.ConceptAlt) === `= ${target}`);
      const partial = rows.filter(r => {
        const concept = normalize(r.ConceptAlt).replace(/^[<=>]\s*/, '');
        return normalize(r.Sciname).startsWith(`${target} `) || concept === target || concept.startsWith(`${target} `);
      });
      const candidates = exact.length ? exact : equivalent.length ? equivalent : partial;
      const match = candidates.length === 0 ? 'not found' : candidates.length > 1 ? 'partial'
        : exact.length ? 'exact' : equivalent.length ? 'equivalent' : 'partial';
      if (match === 'not found') notFound.add(plant.latin_name);
      const localNativity = local.status === 'i' || local.status === 'nnna' ? 'introduced' : 'native';
      const confident = (match === 'exact' || match === 'equivalent') && candidates.length === 1;
      const listNativity = confident ? candidates[0].Nativity : 'Uncertain';
      const nativityComparison = listNativity === 'Native' || listNativity === 'Introduced'
        ? (listNativity.toLowerCase() === localNativity ? 'agrees' : 'says otherwise')
        : 'uncertain';
      suggestions.push({
        deck: deck.id, plant: id, scientificName: plant.latin_name, localNativity, match,
        nameComparison: !confident ? 'uncertain' : normalize(candidates[0].Sciname) === target ? 'agrees' : 'says otherwise',
        nativityComparison,
        candidates: candidates.map(r => ({ name: r.Sciname, concept: r.ConceptAlt, nativity: r.Nativity, family: r.Family })),
        originalSources: [], sourceStatus: 'not supplied', dataset: 'Pennsylvania plant list', version,
      });
    }
  }
  suggestions.sort((a, b) => Number(b.nativityComparison === 'says otherwise') - Number(a.nativityComparison === 'says otherwise')
    || Number(b.nameComparison === 'says otherwise') - Number(a.nameComparison === 'says otherwise')
    || a.deck.localeCompare(b.deck) || a.plant.localeCompare(b.plant));
  return { suggestions, notFound: [...notFound].sort(), recordsRead: rows.length };
}
