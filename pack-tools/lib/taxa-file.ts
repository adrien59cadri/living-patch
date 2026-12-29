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
export function saveTaxa(file: TaxaFile, destination = TAXA_PATH): void {
  const contents = JSON.stringify(TaxaFileSchema.parse(file), null, 2) + '\n';
  const dir = fs.mkdtempSync(path.join(path.dirname(destination), '.taxa-'));
  const temporary = path.join(dir, 'taxa.json');
  try {
    fs.writeFileSync(temporary, contents, { encoding: 'utf-8', mode: fs.statSync(destination).mode & 0o777 });
    fs.renameSync(temporary, destination);
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
    fs.rmdirSync(dir);
  }
}

export function resolveCommonName(name: CommonName): string {
  return typeof name === 'string' ? name : name.en;
}
