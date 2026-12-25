#!/usr/bin/env node

/**
 * Validate all pack data and write what the app downloads:
 *
 *   app/public/packs/{id}.json      one self-contained file per pack (pack + the taxa it uses)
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
const { loadDataset, bundlePack } = await import('./pack-tools/lib/dataset.ts');

const root = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.join(root, 'app', 'public', 'packs');
const includeDrafts = process.env.INCLUDE_DRAFTS === 'true';

const { taxa, packs, errors, warnings } = loadDataset(path.join(root, 'pack-tools'));

if (errors.length > 0) {
  console.error(`❌ ${errors.length} problem(s) in the pack data:`);
  for (const error of errors) console.error(`   ${error}`);
  process.exit(1);
}

// Rough size guide shown in Settings (about 1.3 words per token)
const estimateTokens = text => Math.ceil(text.trim().split(/\s+/).length / 1.3);

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });

const manifest = [];
for (const { pack, raw, format } of packs) {
  if (pack.metadata.status === 'draft' && !includeDrafts) {
    console.log(`⊘ ${pack.metadata.id}: draft, not bundled`);
    continue;
  }
  const json = JSON.stringify(bundlePack(pack, taxa));
  fs.writeFileSync(path.join(outputDir, `${pack.metadata.id}.json`), json);

  const { occurrences, taxonomic_groups, interactions, relations } = pack.data;
  manifest.push({
    ...pack.metadata,
    format,
    rawTokenEstimate: estimateTokens(raw),
    rawBytes: Buffer.byteLength(raw),
    bundledTokenEstimate: estimateTokens(json),
    bundledBytes: Buffer.byteLength(json),
    speciesCount: occurrences.length,
    groupCount: taxonomic_groups.length,
    interactionCount: interactions.length,
    relationsCount: relations.length,
  });
  console.log(`✓ ${pack.metadata.id}: ${occurrences.length} species, ${interactions.length} interactions`);
}
fs.writeFileSync(path.join(outputDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

if (warnings.length > 0) console.log(`⚠ ${warnings.length} warning(s) — see them with: npm run pack:validate -- --verbose`);
