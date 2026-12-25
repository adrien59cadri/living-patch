#!/usr/bin/env node

/**
 * Validate taxa.json and every pack (drafts included), and check that they fit together.
 *
 * Usage: npm run validate [-- --verbose]
 */

import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import { loadDataset } from '../lib/dataset.js';

const packToolsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const verbose = process.argv.includes('--verbose');
const { taxa, packs, errors, warnings } = loadDataset(packToolsDir);

console.log(`${chalk.bold('Taxa:')} ${taxa.length}`);
for (const { file, pack } of packs) {
  const { occurrences, interactions } = pack.data;
  const sourced = interactions.filter(i => i.evidence).length;
  const linked = new Set(interactions.flatMap(i => [i.source, ...i.targets]));
  const unlinked = occurrences.filter(o => !linked.has(o.taxon_id)).length;
  console.log(
    `${chalk.bold(file)} (${pack.metadata.status}): ${occurrences.length} species, ` +
      `${interactions.length} interactions (${sourced} with a source), ${unlinked} species without interactions`,
  );
}

if (warnings.length > 0) {
  console.log(chalk.yellow(`\n⚠ ${warnings.length} warning(s)`));
  for (const warning of verbose ? warnings : warnings.slice(0, 5)) console.log(chalk.yellow(`  ${warning}`));
  if (!verbose && warnings.length > 5) console.log(chalk.gray('  … run with --verbose to see all'));
}

if (errors.length > 0) {
  console.error(chalk.red(`\n❌ ${errors.length} error(s)`));
  for (const error of errors) console.error(chalk.red(`  ${error}`));
  process.exit(1);
}

console.log(chalk.green('\n✓ All data is valid'));
