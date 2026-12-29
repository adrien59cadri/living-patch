#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDataset } from '../lib/dataset.js';
import { checksum, ELTON_LICENSE, ELTON_VERSION, suggestElton } from '../lib/data-suggest.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.cache', 'data-suggest', 'eltontraits');
const FILES = [
  { name: 'BirdFuncDat.txt', id: 5631081 },
  { name: 'BirdFuncDatSources.txt', id: 5631087 },
  { name: 'MamFuncDat.txt', id: 5631084 },
  { name: 'MamFuncDatSources.txt', id: 5631090 },
];

async function downloadMissing() {
  await fs.mkdir(CACHE, { recursive: true });
  for (const file of FILES) {
    const destination = path.join(CACHE, file.name);
    try { await fs.access(destination); continue; }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    const response = await fetch(`https://ndownloader.figshare.com/files/${file.id}`, {
      headers: { 'User-Agent': 'LivingPatch data-suggest (research; https://github.com/adrien59cadri/living-patch)' },
    });
    if (!response.ok) throw new Error(`EltonTraits download ${file.name}: HTTP ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (!bytes.length) throw new Error(`EltonTraits download ${file.name} was empty`);
    await fs.writeFile(destination, bytes, { flag: 'wx' });
  }
}

export async function main(args = process.argv.slice(2)): Promise<number> {
  const [dataset, ...options] = args;
  if (dataset !== 'eltontraits' && dataset !== 'hosts') {
    throw new Error('Usage: npm run data:suggest -- eltontraits|hosts [--deck <id>] [--file <path>]');
  }
  let deck: string | undefined;
  let file: string | undefined;
  for (let i = 0; i < options.length; i++) {
    const option = options[i];
    if (option === '--deck' && options[i + 1] && !deck) deck = options[++i];
    else if (option === '--file' && options[i + 1] && !file) file = options[++i];
    else throw new Error(`Invalid option: ${option}`);
  }
  if (dataset === 'hosts') {
    throw new Error('HOSTS is not yet supported: the museum site refused access. Supply a permitted download to complete the reader.');
  }
  if (!file) await downloadMissing();
  const selected = file ? [path.resolve(file)] : [path.join(CACHE, FILES[0].name), path.join(CACHE, FILES[2].name)];
  const metadata: { file: string; sha256: string; modified: string }[] = [];
  const inputs: { kind: 'bird' | 'mammal'; data: string; sources: string }[] = [];
  for (const dataPath of selected) {
    const bytes = await fs.readFile(dataPath);
    const data = bytes.toString('utf8');
    const header = data.slice(0, data.indexOf('\n'));
    const kind = header.includes('PassNonPass') ? 'bird' : header.includes('MSW3_ID') ? 'mammal' : null;
    if (!kind) throw new Error(`${dataPath}: unrecognized EltonTraits file`);
    const referencePath = path.join(path.dirname(dataPath), kind === 'bird' ? 'BirdFuncDatSources.txt' : 'MamFuncDatSources.txt');
    const referenceBytes = await fs.readFile(referencePath);
    for (const [name, content] of [[dataPath, bytes], [referencePath, referenceBytes]] as const) {
      metadata.push({ file: name, sha256: checksum(content), modified: (await fs.stat(name)).mtime.toISOString() });
    }
    inputs.push({ kind, data, sources: new TextDecoder('windows-1252').decode(referenceBytes) });
  }
  const local = loadDataset(ROOT);
  if (local.errors.length) throw new Error(`Local dataset is invalid:\n${local.errors.join('\n')}`);
  const report = suggestElton(local, inputs, deck);
  console.log(JSON.stringify({
    dataset: 'EltonTraits',
    version: ELTON_VERSION,
    license: ELTON_LICENSE,
    source: 'https://doi.org/10.6084/m9.figshare.3559887.v1',
    files: metadata,
    ...report,
  }, null, 2));
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(code => { process.exitCode = code; }).catch(error => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
