#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDataset } from '../lib/dataset.js';
import { checksum, ELTON_LICENSE, ELTON_VERSION, suggestElton, suggestHosts, suggestPennsylvania } from '../lib/data-suggest.js';
import { RequestClient, sitePause } from '../lib/request.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.cache', 'data-suggest', 'eltontraits');
const client = new RequestClient({ pause: sitePause, retryNetwork: true });
const FILES = [
  { name: 'BirdFuncDat.txt', id: 5631081 },
  { name: 'BirdFuncDatSources.txt', id: 5631087 },
  { name: 'MamFuncDat.txt', id: 5631084 },
  { name: 'MamFuncDatSources.txt', id: 5631090 },
];

async function ensureFile(url: string, destination: string) {
  await fs.mkdir(path.dirname(destination), { recursive: true });
  try { await fs.access(destination); return; }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  const response = await client.fetch(url, {}, { cache: false });
  if (!response.ok) throw new Error(`Download ${url}: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!bytes.length) throw new Error(`Download ${url} was empty`);
  await fs.writeFile(destination, bytes, { flag: 'wx' });
}

async function downloadMissing() {
  for (const file of FILES) await ensureFile(`https://ndownloader.figshare.com/files/${file.id}`, path.join(CACHE, file.name));
}

export async function main(args = process.argv.slice(2)): Promise<number> {
  const [dataset, ...options] = args;
  if (dataset !== 'eltontraits' && dataset !== 'hosts' && dataset !== 'pennsylvania') {
    throw new Error('Usage: npm run data:suggest -- eltontraits|hosts|pennsylvania [--deck <id>] [--file <path>]');
  }
  let deck: string | undefined;
  let file: string | undefined;
  for (let i = 0; i < options.length; i++) {
    const option = options[i];
    if (option === '--deck' && options[i + 1] && !deck) deck = options[++i];
    else if (option === '--file' && options[i + 1] && !file) file = options[++i];
    else throw new Error(`Invalid option: ${option}`);
  }
  const local = loadDataset(ROOT);
  if (local.errors.length) throw new Error(`Local dataset is invalid:\n${local.errors.join('\n')}`);
  if (dataset === 'pennsylvania') {
    const url = 'https://www.naturalheritage.state.pa.us/docs/PlantChecklist.txt';
    const dataPath = file ? path.resolve(file) : path.join(ROOT, '.cache', 'data-suggest', 'pennsylvania', 'PlantChecklist.txt');
    if (!file) await ensureFile(url, dataPath);
    const bytes = await fs.readFile(dataPath);
    const version = 'Checklist version not stated; 2023 Pennsylvania FSUS taxonomic standard';
    const report = suggestPennsylvania(local, bytes.toString('utf8'), version, deck);
    console.log(JSON.stringify({
      dataset: 'Pennsylvania plant list', version, license: 'not stated on checklist page',
      source: 'https://www.naturalheritage.state.pa.us/PlantChecklist.html',
      file: { path: dataPath, sha256: checksum(bytes), modified: (await fs.stat(dataPath)).mtime.toISOString() },
      note: 'Native anywhere in Pennsylvania does not establish nativity at a particular site.',
      ...report,
    }, null, 2));
    return 0;
  }
  if (dataset === 'hosts') {
    const dataPath = file ? path.resolve(file) : path.join(ROOT, '.cache', 'data-suggest', 'hosts', 'hosts.csv');
    const bytes = await fs.readFile(dataPath);
    const manifestPath = path.join(path.dirname(dataPath), 'hosts-manifest.json');
    let manifest: unknown;
    try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    const record = typeof manifest === 'object' && manifest !== null ? manifest as Record<string, unknown> : {};
    const version = typeof record['query-doi'] === 'string' ? record['query-doi'] : 'not supplied';
    const exported = typeof record.end === 'string' ? record.end : 'not supplied';
    const report = suggestHosts(local, bytes.toString('utf8'), version, deck);
    console.log(JSON.stringify({
      dataset: 'HOSTS', version, exported, license: 'CC0 reported in task; not specified in supplied files',
      source: 'https://data.nhm.ac.uk/dataset/hosts',
      file: { path: dataPath, sha256: checksum(bytes), modified: (await fs.stat(dataPath)).mtime.toISOString() },
      note: 'Original studies are not included in the supplied export. Records are leads, not verified links.',
      ...report,
    }, null, 2));
    return 0;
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
