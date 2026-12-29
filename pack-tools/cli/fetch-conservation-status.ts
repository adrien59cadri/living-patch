#!/usr/bin/env node

/**
 * Fetch IUCN conservation status for species in a pack
 *
 * Usage: npm run fetch-conservation-status [options]
 * Example: npm run fetch-conservation-status
 * Example: npm run fetch-conservation-status -- --only-missing
 *
 * Scrapes Wikipedia infoboxes for each species, extracts the IUCN Red List
 * status code (LC, NT, VU, EN, CR, EW, EX, DD), and writes it directly to
 * species.conservation_status. Full labels are never stored — only the code.
 */

import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import { scrapeConservationStatus } from '../lib/wikipedia-scraper.js';
import { RateLimiter } from '../lib/rate-limiter.js';
import { RequestClient, sitePause } from '../lib/request.js';
import { createCheckpoint } from '../lib/checkpoint.js';
import { TAXA_PATH, loadTaxa, resolveCommonName, saveTaxa } from '../lib/taxa-file.js';

const args = process.argv.slice(2);

function printUsage() {
  console.error(`${chalk.gray('Usage:')} npm run fetch-conservation-status [options]`);
  console.error(`${chalk.gray('Example:')} npm run fetch-conservation-status`);
  console.error(`${chalk.gray('Example:')} npm run fetch-conservation-status -- --only-missing`);
  console.error();
  console.error(`${chalk.gray('Options:')}`);
  console.error(`  --only-missing      Skip species that already have a status (update mode)`);
  console.error(`  --overwrite         Re-fetch even if a status already exists`);
  console.error(`  --check             Report results without writing`);
  console.error(`  --fresh             Ask again instead of using cached answers`);
  console.error(`  --delay <ms>        Delay between requests in milliseconds (default: 1000)`);
  console.error(`  --max <count>       Maximum number of species to process (for testing)`);
}

function parseArgs(cliArgs: string[]): {
  delay: number;
  maxSpecies?: number;
  onlyMissing: boolean;
  overwrite: boolean;
  checkMode: boolean;
  fresh: boolean;
} | null {
  let delay = 1000;
  let maxSpecies: number | undefined;
  let onlyMissing = false;
  let overwrite = false;
  let checkMode = false;
  let fresh = false;

  for (let i = 0; i < cliArgs.length; i++) {
    if (cliArgs[i] === '--delay' && cliArgs[i + 1]) {
      delay = parseInt(cliArgs[i + 1], 10);
      i++;
    } else if (cliArgs[i] === '--max' && cliArgs[i + 1]) {
      maxSpecies = parseInt(cliArgs[i + 1], 10);
      i++;
    } else if (cliArgs[i] === '--only-missing') {
      onlyMissing = true;
    } else if (cliArgs[i] === '--overwrite') {
      overwrite = true;
    } else if (cliArgs[i] === '--check') {
      checkMode = true;
    } else if (cliArgs[i] === '--fresh') {
      fresh = true;
    }
  }

  return { delay, maxSpecies, onlyMissing, overwrite, checkMode, fresh };
}

export async function main(cliArgs = args): Promise<number> {
  const parsed = parseArgs(cliArgs);

  if (!parsed) {
    return 1;
  }

  const { delay: requestDelay, maxSpecies, onlyMissing, overwrite, checkMode, fresh } = parsed;
  const taxaFile = loadTaxa();

  console.log(chalk.blue('🔍 Fetching IUCN conservation status from Wikipedia...'));
  console.log(`${chalk.gray('Request delay:')} ${requestDelay}ms`);
  if (onlyMissing) console.log(`${chalk.gray('Mode:')} Only missing status (--only-missing)`);
  if (overwrite) console.log(`${chalk.gray('Mode:')} Overwrite existing status (--overwrite)`);
  console.log();

  const allSpecies = taxaFile.taxa;
  const speciesCount = Math.min(allSpecies.length, maxSpecies || allSpecies.length);
  const speciesToProcess = allSpecies.slice(0, speciesCount);

  console.log(`${chalk.gray('Processing:')} ${speciesToProcess.length} species`);
  console.log();

  const rateLimiter = new RateLimiter(requestDelay);
  const client = new RequestClient({ readCache: true, writeCache: !checkMode, fresh, pause: sitePause, retryNetwork: true });

  let successful = 0;
  const missing: string[] = [];
  const unavailable: string[] = [];
  const skipped: string[] = [];
  let alreadyHad = 0;
  const checkpoint = createCheckpoint(() => saveTaxa(taxaFile));

  for (let i = 0; i < speciesToProcess.length; i++) {
    const species = speciesToProcess[i];
    const progress = `[${i + 1}/${speciesToProcess.length}]`;

    // Skip if already has status and not overwriting
    if (!overwrite && species.conservation_status && onlyMissing) {
      console.log(`${chalk.gray(progress)} ${chalk.gray('✓')} Already has status (${species.conservation_status}): ${resolveCommonName(species.common_name)}`);
      alreadyHad++;
      continue;
    }

    if (!overwrite && species.conservation_status) {
      alreadyHad++;
      continue;
    }

    if (!species.latin_name && !species.common_name) {
      skipped.push(species.id);
      continue;
    }

    let changed = false;
    try {
      process.stdout.write(`${chalk.cyan(progress)} ${resolveCommonName(species.common_name)}... `);

      const status = await rateLimiter.execute(() =>
        scrapeConservationStatus(species.latin_name, resolveCommonName(species.common_name), client)
      );

      if (status) {
        console.log(chalk.green(`✓ ${status}`));
        if (!checkMode) {
          species.conservation_status = status;
          changed = true;
        }
        successful++;
      } else {
        console.log(chalk.yellow('✗ Not found'));
        missing.push(species.id);
      }
    } catch (error) {
      console.log(chalk.red('✗ Error'));
      console.error(chalk.red(`  ${error instanceof Error ? error.message : String(error)}`));
      unavailable.push(species.id);
    }
    if (changed) checkpoint.changed();
  }

  checkpoint.flush();
  console.log();
  console.log(chalk.bold('Summary:'));
  console.log(`${chalk.green('✓ Found:')} ${successful}`);
  if (alreadyHad > 0) {
    console.log(`${chalk.blue('→ Already had status:')} ${alreadyHad}/${speciesToProcess.length}`);
  }
  console.log(`${chalk.yellow('✗ Not found:')} ${missing.length}`);
  console.log(`${chalk.red('? Could not ask:')} ${unavailable.length}`);
  console.log(`${chalk.gray('⊘ Skipped:')} ${skipped.length}/${speciesToProcess.length}`);

  if (!checkMode && successful > 0) {
    console.log();
    console.log(chalk.green('✓ Pack updated with conservation status:'));
    console.log(`  ${path.relative(process.cwd(), TAXA_PATH)}`);
  }
  return unavailable.length > 0 ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(code => { process.exitCode = code; }).catch(error => {
    console.error(chalk.red('❌ Unexpected error:'));
    console.error(chalk.gray(error instanceof Error ? error.message : String(error)));
    process.exitCode = 1;
  });
}
