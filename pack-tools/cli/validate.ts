#!/usr/bin/env node

/**
 * Validate the catalogue and every pack (drafts included), and check that they fit together.
 *
 * Usage: npm run validate [-- --verbose]
 */

import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import { loadDataset } from '../lib/dataset.js';

const packToolsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const verbose = process.argv.includes('--verbose');
const { taxa, interactions, packs, errors, warnings } = loadDataset(packToolsDir);

console.log(`${chalk.bold('Catalogue:')} ${taxa.length} species, ${interactions.length} interactions (${interactions.filter(i => i.evidence).length} with a source)`);
for (const { file, pack } of packs) {
  console.log(`${chalk.bold(file)} (${pack.metadata.status})`);
  for (const { region, species } of pack.guides) {
    const here = interactions.filter(i => i.regions.includes(region));
    const linked = new Set(here.flatMap(i => [i.source, ...i.targets]));
    console.log(`  guide ${region}: ${species.length} species, ${here.length} interactions, ${species.filter(s => !linked.has(s.id)).length} species without any`);
  }
  for (const deck of pack.decks) console.log(`  deck ${deck.id}: ${deck.species.length} species from ${deck.region}`);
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
