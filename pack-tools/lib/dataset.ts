/**
 * Loads taxa.json and every pack, and checks that they fit together.
 * Used by the validator CLI, the app build and the tests, so all three agree.
 */

import fs from 'fs';
import path from 'path';
import { decode } from '@toon-format/toon';
import type { ZodError, ZodTypeAny, infer as ZodInfer } from 'zod';
import { PackSchema, TaxaFileSchema } from './schema.js';
import type { BundledPack, Pack, Taxon } from './schema.js';

export interface LoadedPackFile {
  file: string;
  format: 'json' | 'toon';
  raw: string;
  pack: Pack;
}

export interface Dataset {
  taxa: Taxon[];
  packs: LoadedPackFile[];
  errors: string[];
  warnings: string[];
}

/** Parse a pack or taxa file by extension. */
export function parseDataFile(filePath: string): { raw: string; data: unknown; format: 'json' | 'toon' } {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const format = filePath.endsWith('.toon') ? 'toon' : 'json';
  return { raw, data: format === 'toon' ? decode(raw) : JSON.parse(raw), format };
}

function formatIssues(file: string, error: ZodError): string[] {
  return error.issues.map(issue => `${file}: ${issue.path.join('.') || 'root'} — ${issue.message}`);
}

function readValidated<S extends ZodTypeAny>(
  filePath: string,
  schema: S,
  errors: string[],
): { raw: string; format: 'json' | 'toon'; value: ZodInfer<S> } | null {
  const file = path.basename(filePath);
  try {
    const { raw, data, format } = parseDataFile(filePath);
    const result = schema.safeParse(data);
    if (!result.success) {
      errors.push(...formatIssues(file, result.error));
      return null;
    }
    return { raw, format, value: result.data };
  } catch (err) {
    errors.push(`${file}: ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }
}

/** Load and fully check the dataset. Never throws for bad data: read `errors`. */
export function loadDataset(packToolsDir: string): Dataset {
  const errors: string[] = [];
  const taxaFile = readValidated(path.join(packToolsDir, 'taxa.json'), TaxaFileSchema, errors);
  const taxa = taxaFile?.value.taxa ?? [];

  const packsDir = path.join(packToolsDir, 'packs');
  const packs: LoadedPackFile[] = [];
  for (const file of fs.readdirSync(packsDir).filter(f => /\.(json|toon)$/.test(f)).sort()) {
    const loaded = readValidated(path.join(packsDir, file), PackSchema, errors);
    if (loaded) packs.push({ file, format: loaded.format, raw: loaded.raw, pack: loaded.value });
  }

  const checks = checkDataset(taxa, packs.map(p => p.pack));
  return { taxa, packs, errors: [...errors, ...checks.errors], warnings: checks.warnings };
}

/** False for wider groups such as "Solidago spp." or "Lepidoptera order". */
function isSpeciesName(latinName: string): boolean {
  return latinName.includes(' ') && !/ (spp?\.?|family|order|class|phylum)$/i.test(latinName);
}

/** Cross-file rules that a schema alone cannot express. */
export function checkDataset(taxa: Taxon[], packs: Pack[]): { errors: string[]; warnings: string[] } {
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
  const seenOccurrences = new Set<string>();
  const usedTaxa = new Set<string>();
  const allGroups = new Set<string>();
  const allPlaces = new Set<string>();
  const taxonById = new Map(taxa.map(t => [t.id, t]));

  for (const { metadata, data } of packs) {
    const at = metadata.id;
    if (packIds.has(at)) errors.push(`${at}: duplicate pack ID`);
    packIds.add(at);

    const known = new Set<string>();
    for (const group of data.taxonomic_groups) {
      if (allGroups.has(group.id)) errors.push(`${at}: duplicate group ID ${group.id}`);
      allGroups.add(group.id);
      known.add(group.id);
    }

    for (const occurrence of data.occurrences) {
      const { taxon_id, region } = occurrence;
      if (!ids.has(taxon_id)) errors.push(`${at}: occurrence of unknown taxon ${taxon_id}`);
      const key = `${taxon_id}@${region}`;
      if (seenOccurrences.has(key)) errors.push(`${at}: ${taxon_id} is listed twice in ${region}`);
      seenOccurrences.add(key);
      usedTaxa.add(taxon_id);
      known.add(taxon_id);
    }

    // A pack can be enabled on its own, so everything it refers to must be inside it.
    const requireKnown = (id: string, where: string) => {
      if (!known.has(id)) errors.push(`${at}: ${where} refers to ${id}, which is not in this pack`);
    };

    const requireStage = (id: string, stage: string | undefined) => {
      if (stage === undefined) return;
      const stages = data.occurrences.find(o => o.taxon_id === id)?.life_stages ?? [];
      if (!stages.some(s => typeof s !== 'string' && s.name === stage)) {
        errors.push(`${at}: ${id} has no life stage called "${stage}"`);
      }
    };

    const seenInteractions = new Set<string>();
    for (const { verb, source, targets, source_stage, target_stage } of data.interactions) {
      requireStage(source, source_stage);
      requireStage(targets[0], target_stage);
      requireKnown(source, `"${verb}"`);
      for (const target of targets) {
        requireKnown(target, `${source} "${verb}"`);
        const key = `${verb}|${source}|${target}`;
        if (seenInteractions.has(key)) errors.push(`${at}: duplicate interaction ${source} ${verb} ${target}`);
        seenInteractions.add(key);
      }
    }
    for (const relation of data.relations) {
      for (const member of relation.members) requireKnown(member, `relation "${relation.type}"`);
    }
    for (const place of data.places) {
      if (allPlaces.has(place.id)) errors.push(`${at}: duplicate place ID ${place.id}`);
      allPlaces.add(place.id);
      const here = new Set(data.occurrences.filter(o => o.region === place.region).map(o => o.taxon_id));
      const listed = new Set<string>();
      for (const id of place.species) {
        if (!here.has(id)) errors.push(`${at}: place ${place.id} lists ${id}, which does not occur in ${place.region} in this pack`);
        if (listed.has(id)) errors.push(`${at}: place ${place.id} lists ${id} twice`);
        listed.add(id);
      }
    }
    for (const id of known) {
      const group = taxonById.get(id)?.taxonomic_group;
      if (group && !group.startsWith('group_')) warnings.push(`taxa: ${id} has unusual taxonomic_group "${group}"`);
    }
  }

  for (const id of ids) {
    if (!usedTaxa.has(id)) errors.push(`taxa: ${id} does not occur in any pack`);
  }

  return { errors, warnings };
}

/** The self-contained file the app downloads: a pack plus just the taxa it uses. */
export function bundlePack(pack: Pack, taxa: Taxon[]): BundledPack {
  const used = new Set(pack.data.occurrences.map(o => o.taxon_id));
  return { ...pack, taxa: taxa.filter(t => used.has(t.id)) };
}
