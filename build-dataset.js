#!/usr/bin/env node

/**
 * Validate all pack data and write what the app downloads:
 *
 *   app/public/packs/{id}.json      one self-contained file per pack (guides and decks, with what they use of the catalogue)
 *   app/public/packs/manifest.json  metadata and counts only
 *
 * Any invalid data stops the build. Runs automatically before `npm run dev` and `npm run build`.
 * Set INCLUDE_DRAFTS=true to bundle draft packs too.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { register } from 'tsx/esm/api';

register();
const { loadDataset } = await import('./pack-tools/lib/dataset.ts');
const { bundlePack } = await import('./pack-tools/lib/bundle.ts');
const { measurePackSize } = await import('./pack-tools/lib/pack-size.ts');

const root = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.join(root, 'app', 'public', 'packs');
const includeDrafts = process.env.INCLUDE_DRAFTS === 'true';

const { taxa, interactions, packs, errors, warnings } = loadDataset(path.join(root, 'pack-tools'));

if (errors.length > 0) {
  console.error(`❌ ${errors.length} problem(s) in the pack data:`);
  for (const error of errors) console.error(`   ${error}`);
  process.exit(1);
}

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });

const manifest = [];
for (const { pack } of packs) {
  if (pack.metadata.status === 'draft' && !includeDrafts) {
    console.log(`⊘ ${pack.metadata.id}: draft, not bundled`);
    continue;
  }
  const bundle = bundlePack(pack, taxa, interactions);
  const json = JSON.stringify(bundle);
  fs.writeFileSync(path.join(outputDir, `${pack.metadata.id}.json`), json);
  const size = measurePackSize(pack.metadata.id, json);

  const { data } = bundle;
  manifest.push({
    ...pack.metadata,
    bytes: Buffer.byteLength(json),
    speciesCount: data.occurrences.length,
    groupCount: data.taxonomic_groups.length,
    interactionCount: data.interactions.length,
    relationsCount: data.relations.length,
  });
  console.log(`✓ ${pack.metadata.id}: ${data.occurrences.length} species, ${data.interactions.length} interactions, ${data.decks.length} deck(s), ${(size.bytes / 1000).toFixed(1)} KB gzip`);
  if (size.warning) console.warn(`⚠ ${size.warning}`);
}
fs.writeFileSync(path.join(outputDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

if (warnings.length > 0) console.log(`⚠ ${warnings.length} warning(s) — see them with: npm run pack:validate -- --verbose`);
