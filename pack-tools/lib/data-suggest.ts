import { createHash } from 'node:crypto';
import type { Dataset } from './dataset.js';
import type { Taxon } from './schema.js';

export const ELTON_VERSION = '1.0 (figshare 3559887 v1)';
export const ELTON_LICENSE = 'CC0-1.0';

// GBIF Backbone matches, checked 2026-12-29.
const OLD_NAMES: Record<string, string> = {
  'Dryobates pubescens': 'Picoides pubescens',
  'Setophaga coronata': 'Dendroica coronata',
};

type Diet = NonNullable<Taxon['diet']>[number];

const FOODS: { column: string; label: string; diets: Diet[] }[] = [
  { column: 'Diet-Inv', label: 'invertebrates', diets: ['invertivore'] },
  { column: 'Diet-Vend', label: 'endothermic vertebrates', diets: [] },
  { column: 'Diet-Vect', label: 'ectothermic vertebrates', diets: [] },
  { column: 'Diet-Vfish', label: 'fish', diets: ['piscivore'] },
  { column: 'Diet-Vunk', label: 'other vertebrates', diets: [] },
  { column: 'Diet-Scav', label: 'carrion', diets: ['scavenger'] },
  { column: 'Diet-Fruit', label: 'fruit', diets: ['frugivore'] },
  { column: 'Diet-Nect', label: 'nectar', diets: ['nectarivore'] },
  { column: 'Diet-Seed', label: 'seeds', diets: ['granivore'] },
  { column: 'Diet-PlantO', label: 'other plant material', diets: [] },
];

export type TableRow = Record<string, string>;

/** Parse quoted TSV, including fields containing tabs and newlines. */
export function parseTsv(text: string): TableRow[] {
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
    else if (c === '\t') { row.push(value); value = ''; }
    else if (c === '\n') { row.push(value.replace(/\r$/, '')); rows.push(row); row = []; value = ''; }
    else value += c;
  }
  if (quoted) throw new Error('Unclosed quoted TSV field');
  if (value || row.length) { row.push(value.replace(/\r$/, '')); rows.push(row); }
  const header = rows.shift();
  while (header?.length && header[header.length - 1] === '') header.pop();
  if (!header?.length || new Set(header).size !== header.length) throw new Error('Invalid TSV header');
  return rows.filter(r => r.some(Boolean)).map((r, index) => {
    while (r.length > header.length && r[r.length - 1] === '') r.pop();
    if (r.length !== header.length) throw new Error(`TSV row ${index + 2}: expected ${header.length} fields, got ${r.length}`);
    return Object.fromEntries(header.map((h, i) => [h, r[i]]));
  });
}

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
  sourceStatus: 'identified' | 'not specified';
  originalSources: string[];
  dataset: string;
  version: string;
};

const EATING = new Set(['eats', 'eats_plant', 'eats_seeds', 'eats_fruit', 'sips_nectar', 'raises_young_on']);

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
      const foodIds = new Set<string>();
      for (const link of dataset.interactions) {
        if (link.source !== animal.id || !link.regions.includes(deck.region) || !EATING.has(link.verb)) continue;
        for (const target of link.targets) {
          for (const candidate of present) {
            if (candidate.id === target || candidate.taxonomic_group === target) foodIds.add(candidate.id);
          }
        }
      }
      const sourceIds = match.row['Diet-Source'].match(/Ref_\d+/g) ?? [];
      const originalSources = sourceIds.map(id => {
        const source = match.references.get(id);
        if (!source) throw new Error(`Missing reference ${id} for ${match.row.Scientific}`);
        return `${id}: ${source}`;
      });
      const sourceStatus = originalSources.length ? 'identified' : 'not specified';
      if (!originalSources.length) originalSources.push(`Not specified by dataset: ${match.row['Diet-Source'] || '(empty)'}`);
      for (const food of FOODS) {
        const raw = match.row[food.column];
        if (!/^\d+(?:\.\d+)?$/.test(raw)) throw new Error(`Invalid ${food.column} for ${match.row.Scientific}: ${raw}`);
        const share = Number(raw);
        if (share < 0 || share > 100) throw new Error(`Out-of-range ${food.column} for ${match.row.Scientific}`);
        if (!share) continue;
        suggestions.push({
          deck: deck.id, animal: animal.id, scientificName: animal.latin_name, matchedName: match.row.Scientific,
          food: food.label, share, foodSpeciesInDeck: foodIds.size,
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
