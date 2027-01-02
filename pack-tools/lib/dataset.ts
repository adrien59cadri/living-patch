/**
 * Loads the catalogue (taxa.json, interactions.json) and every pack, and checks that they fit together.
 * Used by the validator CLI, the app build and the tests, so all three agree.
 */

import fs from 'fs';
import path from 'path';
import type { ZodError, ZodTypeAny, infer as ZodInfer } from 'zod';
import { creditErrors, silhouettes } from './credits.js';
import { OUTCOMES } from './campaign-events.js';
import { LIVING, fillDecks, occurrenceOf } from './bundle.js';
import { InteractionsFileSchema, PackSchema, TaxaFileSchema } from './schema.js';
import type { Interaction, Occurrence, Pack, Taxon } from './schema.js';
import { FORMS, LAND_CHANGES, LAND_TYPES, reachableTypes } from './vocabulary.js';

export interface LoadedPackFile {
  file: string;
  pack: Pack;
}

export interface Dataset {
  taxa: Taxon[];
  interactions: Interaction[];
  packs: LoadedPackFile[];
  errors: string[];
  warnings: string[];
}

function formatIssues(file: string, error: ZodError): string[] {
  return error.issues.map(issue => `${file}: ${issue.path.join('.') || 'root'} — ${issue.message}`);
}

function readValidated<S extends ZodTypeAny>(
  filePath: string,
  schema: S,
  errors: string[],
): ZodInfer<S> | null {
  const file = path.basename(filePath);
  try {
    const result = schema.safeParse(JSON.parse(fs.readFileSync(filePath, 'utf-8')));
    if (result.success) return result.data;
    errors.push(...formatIssues(file, result.error));
  } catch (err) {
    errors.push(`${file}: ${err instanceof Error ? err.message : String(err)}`);
  }
  return null;
}

/** Load and fully check the dataset. Never throws for bad data: read `errors`. */
export function loadDataset(packToolsDir: string): Dataset {
  const errors: string[] = [];
  const catalogue = readValidated(path.join(packToolsDir, 'taxa.json'), TaxaFileSchema, errors);
  const taxa = catalogue?.taxa ?? [];
  const links = readValidated(path.join(packToolsDir, 'interactions.json'), InteractionsFileSchema, errors);
  const interactions = links?.interactions ?? [];

  const packsDir = path.join(packToolsDir, 'packs');
  const packs: LoadedPackFile[] = [];
  for (const file of fs.readdirSync(packsDir).filter(f => f.endsWith('.json')).sort()) {
    const pack = readValidated(path.join(packsDir, file), PackSchema, errors);
    if (pack) packs.push({ file, pack: { ...pack, decks: fillDecks(pack.decks) } });
  }

  errors.push(...creditErrors([
    ...catalogue?.datasets ?? [], ...links?.datasets ?? [],
    ...packs.flatMap(({ pack }) => pack.metadata.datasets ?? []),
    ...Object.values(silhouettes).map(item => item.dataset),
  ]));
  const checks = checkDataset(taxa, packs.map(p => p.pack), interactions);
  return { taxa, interactions, packs, errors: [...errors, ...checks.errors], warnings: checks.warnings };
}

/** False for wider groups such as "Solidago spp." or "Lepidoptera order". */
function isSpeciesName(latinName: string): boolean {
  return latinName.includes(' ') && !/ (spp?\.?|family|order|class|phylum)$/i.test(latinName);
}

const EATS = new Set<string>(['eats', 'eats_plant', 'eats_seeds', 'eats_fruit', 'sips_nectar']);
const EATS_PLANTS = new Set<string>(['eats_plant', 'eats_seeds', 'eats_fruit']);
const MEAT_ONLY = new Set<string>(['carnivore', 'insectivore', 'piscivore']);
const PLANT_FORMS = new Set<string>(['plant', ...Object.entries(FORMS).filter(([, form]) => form.group === 'plant').map(([id]) => id)]);

/** Cross-file rules that a schema alone cannot express. */
export function checkDataset(taxa: Taxon[], packs: Pack[], interactions: Interaction[]): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  const ids = new Set<string>();
  const latinNames = new Map<string, string>();
  for (const taxon of taxa) {
    if (ids.has(taxon.id)) errors.push(`taxa: duplicate ID ${taxon.id}`);
    ids.add(taxon.id);

    if (isSpeciesName(taxon.latin_name)) {
      const latin = taxon.latin_name.toLowerCase();
      const twin = latinNames.get(latin);
      if (twin) errors.push(`taxa: ${taxon.id} and ${twin} are both "${taxon.latin_name}" — merge them and keep the old ID in aliases`);
      latinNames.set(latin, taxon.id);
    }

    if (!taxon.image) warnings.push(`taxa: ${taxon.id} has no image`);
  }
  const aliases = new Set<string>();
  for (const taxon of taxa) {
    for (const alias of taxon.aliases ?? []) {
      if (ids.has(alias) || aliases.has(alias)) errors.push(`taxa: alias ${alias} on ${taxon.id} is already in use`);
      aliases.add(alias);
    }
  }

  const packIds = new Set<string>();
  const usedTaxa = new Set<string>();
  const allGroups = new Set<string>();
  const allDecks = new Set<string>();
  const taxonById = new Map(taxa.map(t => [t.id, t]));
  /** What each guide holds, by region: species with everything filled in, and groups with nothing */
  const guides = new Map<string, Map<string, Occurrence | null>>();

  for (const { metadata, guides: own } of packs) {
    if (packIds.has(metadata.id)) errors.push(`${metadata.id}: duplicate pack ID`);
    packIds.add(metadata.id);

    for (const guide of own) {
      const at = `${metadata.id}: ${guide.region} guide`;
      if (guides.has(guide.region)) errors.push(`${at}: this region already has a guide. Add to that one`);
      const known = new Map<string, Occurrence | null>();
      guides.set(guide.region, known);

      for (const group of guide.taxonomic_groups) {
        if (allGroups.has(group.id)) errors.push(`${at}: duplicate group ID ${group.id}`);
        allGroups.add(group.id);
        known.set(group.id, null);
      }
      for (const entry of guide.species) {
        const taxon = taxonById.get(entry.id);
        if (!taxon) errors.push(`${at}: unknown species ${entry.id}`);
        if (taxon && !PLANT_FORMS.has(taxon.form) && (entry.soil || entry.shade || entry.root_depth)) {
          errors.push(`${at}: ${entry.id} has plant growing facts but is not a plant`);
        }
        if (known.has(entry.id)) errors.push(`${at}: ${entry.id} is listed twice`);
        const occurrence = occurrenceOf(entry, taxon, guide.region);
        if (taxon && !occurrence.functional_description) errors.push(`${at}: ${entry.id} has no functional_description, here or in taxa.json`);
        for (const key of LIVING) {
          if (entry[key] !== undefined && JSON.stringify(entry[key]) === JSON.stringify(taxon?.[key])) {
            errors.push(`${at}: ${entry.id} repeats its usual ${key}. Leave it out`);
          }
        }
        known.set(entry.id, occurrence);
        usedTaxa.add(entry.id);
      }
      for (const relation of guide.relations) {
        for (const member of relation.members) {
          if (!known.has(member)) errors.push(`${at}: relation "${relation.type}" refers to ${member}, which is not in this guide`);
        }
      }
    }
  }

  const seenInteractions = new Set<string>();
  for (const { verb, source, targets, regions, evidence, by } of interactions) {
    const what = `interactions: ${source} ${verb}`;
    if (!evidence) errors.push(`${what} ${targets.join(', ')}: has no source. Add evidence, or leave the link out`);
    if (EATS.has(verb)) {
      const eater = taxonById.get(source);
      if (eater?.ecological_role === 'producer') errors.push(`${what}: a plant does not eat`);
      const diet = eater?.diet ?? [];
      // 'by' explicitly describes a young stage whose food differs from the adult diet.
      if (!by && EATS_PLANTS.has(verb) && diet.length > 0 && diet.every(d => MEAT_ONLY.has(d))) {
        warnings.push(`${what} ${targets.join(', ')}: but its diet in taxa.json is only ${diet.join(', ')}`);
      }
    }
    for (const region of regions) {
      const known = guides.get(region);
      if (!known) {
        errors.push(`${what}: there is no guide for ${region}`);
        continue;
      }
      for (const id of [source, ...targets]) {
        if (!known.has(id)) errors.push(`${what}: ${id} is not in the ${region} guide`);
      }
      for (const target of targets) {
        const key = `${region}|${verb}|${source}|${target}`;
        if (seenInteractions.has(key)) errors.push(`${what} ${target}: duplicate interaction in ${region}`);
        seenInteractions.add(key);
      }
    }
  }

  for (const { metadata, guides: own, decks } of packs) {
    for (const deck of decks) {
      const at = `${metadata.id}: ${deck.id} deck`;
      if (allDecks.has(deck.id)) errors.push(`${at}: duplicate deck ID`);
      allDecks.add(deck.id);
      const known = guides.get(deck.region);
      // The app loads one pack at a time, and a deck is no use without its guide
      if (!own.some(g => g.region === deck.region)) errors.push(`${at}: must be in the same pack as its guide (${deck.region})`);
      if (deck.life_of) {
        const other = decks.find(o => o.id === deck.life_of);
        if (!other || other.life_of || other.region !== deck.region) errors.push(`${at}: can't have the life of ${deck.life_of}. That must be a deck of the same pack and guide, with a list of its own`);
      }
      const listed = new Set<string>();
      for (const id of deck.species) {
        if (known && !known.get(id)) errors.push(`${at}: ${id} is not in the ${deck.region} guide`);
        if (listed.has(id)) errors.push(`${at}: ${id} is listed twice`);
        listed.add(id);
      }
      for (const id of (deck.neighbors ?? []).flatMap(n => n.species)) {
        if (!listed.has(id)) errors.push(`${at}: ${id} comes from a neighbor, but is not one of its species`);
        if (!taxonById.get(id)?.arrives) errors.push(`${at}: ${id} comes from a neighbor, but has no \`arrives\` to say how`);
      }
      for (const id of [...(deck.begins_with?.species ?? []), ...(deck.begins_with?.weeds ?? [])]) {
        if (!listed.has(id)) errors.push(`${at}: begins with ${id}, which is not one of its species`);
      }
      for (const { land, begins_as, wood, changes } of deck.lands) {
        if (changes && !begins_as) errors.push(`${at}: ${land} lists changes, but not what it begins as`);
        if (!begins_as) continue;
        const types = [...reachableTypes(begins_as, changes ?? [])];
        for (const id of changes ?? []) if (!LAND_CHANGES[id].steps.some(([from]) => types.includes(from))) errors.push(`${at}: ${land} can never be a type that "${id}" begins from`);
        if (wood && !types.some(t => /_?trees$/.test(LAND_TYPES[t].grown))) errors.push(`${at}: ${land} names a kind of wood, but never becomes one`);
      }
      for (const start of deck.starts ?? []) {
        const what = `${at}: start ${start.id}`;
        if (deck.starts!.filter(s => s.id === start.id).length > 1) errors.push(`${what}: listed twice`);
        for (const id of [...start.species, ...(start.weeds ?? [])]) if (!listed.has(id)) errors.push(`${what}: begins with ${id}, which is not one of the deck's species`);
        for (const id of start.weeds ?? []) if (known?.get(id) && known.get(id)!.status !== 'i') errors.push(`${what}: ${id} is not invasive, so it can't be a weed`);
        const lands = deck.lands.filter(l => !start.land || l.land === start.land);
        if (lands.length !== 1) errors.push(`${what}: must be on exactly one land of the deck`);
        if (start.setback && !lands.some(l => l.setbacks.includes(start.setback!))) errors.push(`${what}: ${start.setback} is not a setback of its land`);
      }
      if (deck.on_map) {
        const start = deck.starts?.find(s => s.id === deck.on_map!.start);
        if (!start) errors.push(`${at}: on the map it begins with ${deck.on_map.start}, which is not one of its starts`);
        else if (!start.land && deck.lands.length > 1) errors.push(`${at}: its start on the map must name one land`);
      }
      if (deck.settlement) {
        const { species, plankton } = deck.settlement;
        if (!deck.begins_with?.species.includes(species) || !plankton[species]) errors.push(`${at}: settlement species needs a starting population and plankton evidence`);
        for (const id of Object.keys(plankton)) if (!listed.has(id)) errors.push(`${at}: plankton feeder ${id} is missing from the deck`);
      }
      if (deck.grazing && !deck.grazer) errors.push(`${at}: grazing settings need a grazer`);
      if (deck.grazer && !listed.has(deck.grazer)) errors.push(`${at}: its grazer ${deck.grazer} is not one of its species`);
    }
  }

  for (const { metadata, paths, lines, decks, planned } of packs) {
    const linked = new Set(paths.filter(p => !p.is_past).flatMap(({ between: [a, b] }) => [`${a} ${b}`, `${b} ${a}`]));
    for (const { name, stops } of lines) {
      stops.slice(1).forEach((stop, i) => {
        if (!linked.has(`${stops[i]} ${stop}`)) errors.push(`${metadata.id}: line ${name}: no path links ${stops[i]} and ${stop}`);
      });
    }
    // Every place has to open at some point, from those to begin with
    const reached = new Set(decks.filter(d => !d.waits_for).map(d => d.id));
    for (let before = -1; before < reached.size;) {
      before = reached.size;
      for (const d of decks) if (d.waits_for?.some(w => reached.has(w.place) && decks.find(o => o.id === w.place)!.region === d.region)) reached.add(d.id);
    }
    for (const { id } of decks) if (!reached.has(id)) errors.push(`${metadata.id}: deck ${id}: nothing on its map can open it`);
    const spots = [...decks, ...planned].map(d => d.map_spot.join());
    if (new Set(spots).size < spots.length) errors.push(`${metadata.id}: two places have the same map_spot`);
    for (const { between, by, opens } of paths) {
      const at = `${metadata.id}: path ${between.join(' to ')}`;
      if (between[0] === between[1]) errors.push(`${at}: links a place to itself`);
      for (const id of between) if (!allDecks.has(id)) errors.push(`${at}: there is no deck ${id}`);
      if (by.includes('land')) errors.push(`${at}: animals can only walk across once the player makes a corridor. Give it a \`road\` instead`);
      if (!opens) continue;
      if (!between.includes(opens.to)) errors.push(`${at}: opens to ${opens.to}, which is not one of its places`);
      if (paths.filter(p => p.opens?.to === opens.to).length > 1) errors.push(`${at}: more than one path opens to ${opens.to}`);
      for (const id of opens.brings) if (taxa.find(t => t.id === id)?.arrives?.by !== 'stream') errors.push(`${at}: ${id} has no source for traveling by stream`);
      for (const id of opens.ladder?.brings ?? []) if (!opens.brings.includes(id)) errors.push(`${at}: ${id} gets up the ladder, but does not come once the stream is open`);
    }
  }

  for (const { metadata, campaigns, decks } of packs) {
    for (const campaign of campaigns) {
      const known = new Set<string>(OUTCOMES);
      const visits = new Map<string, number>();
      campaign.steps.forEach((step, i) => {
        const at = `${metadata.id}: campaign ${campaign.id}, ${step.id}`;
        const deck = decks.find(d => d.id === step.place);
        if (campaign.steps.findIndex(s => s.id === step.id) !== i) errors.push(`${at}: listed twice`);
        if (!deck) errors.push(`${at}: there is no deck ${step.place} in this pack`);
        if (deck && !!campaign.story !== !!deck.campaign_only) errors.push(`${at}: story campaigns and story-only decks must be used together`);
        const before = visits.get(step.place) ?? 0;
        if (step.chapter !== before + 1) errors.push(`${at}: plays chapter ${step.chapter} of ${step.place}, but chapter ${before + 1} comes next there`);
        if (step.start && before > 0) errors.push(`${at}: goes on with a patch, so it can't have a start`);
        if (step.start && !deck?.starts?.some(s => s.id === step.start)) errors.push(`${at}: ${step.place} has no start ${step.start}`);
        visits.set(step.place, step.chapter);
        for (const id of (step.events ?? []).flatMap(e => [e.if, e.unless])) if (id && !known.has(id)) errors.push(`${at}: an event depends on ${id}, which can't have been chosen yet`);
        for (const { id } of step.choice?.options ?? []) {
          if (known.has(id)) errors.push(`${at}: choice ${id} is listed twice`);
          known.add(id);
        }
      });
    }
  }

  for (const taxon of taxa) {
    const group = taxon.taxonomic_group;
    if (group && !allGroups.has(group)) warnings.push(`taxa: ${taxon.id} is in "${group}", which no guide describes`);
  }

  for (const id of ids) {
    if (!usedTaxa.has(id)) errors.push(`taxa: ${id} is not in any guide`);
  }

  return { errors, warnings };
}
