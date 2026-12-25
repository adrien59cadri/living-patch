/** Shared by the Wikipedia CLIs: everything they fetch (images, names, IUCN status) lives in taxa.json. */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TaxaFileSchema } from './schema.js';
import type { CommonName, TaxaFile } from './schema.js';

export const TAXA_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'taxa.json');

export function loadTaxa(): TaxaFile {
  return TaxaFileSchema.parse(JSON.parse(fs.readFileSync(TAXA_PATH, 'utf-8')));
}

/** Validates before writing, so a bad scrape can never corrupt the file. */
export function saveTaxa(file: TaxaFile): void {
  fs.writeFileSync(TAXA_PATH, JSON.stringify(TaxaFileSchema.parse(file), null, 2) + '\n', 'utf-8');
}

export function resolveCommonName(name: CommonName): string {
  return typeof name === 'string' ? name : name.en;
}
