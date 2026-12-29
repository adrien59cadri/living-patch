#!/usr/bin/env node

/**
 * Fetch Wikipedia vernacular names for species in a pack
 *
 * Usage: npm run fetch-names --lang <code> [options]
 * Example: npm run fetch-names -- --lang fr
 * Example: npm run fetch-names -- --lang fr --only-missing
 *
 * Queries the Wikipedia langlinks API and writes the result into
 * common_name as an additional language key (e.g. common_name.fr).
 */

import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import { fetchLangName } from '../lib/wikipedia-names.js';
import { RateLimiter } from '../lib/rate-limiter.js';
import { RequestClient, sitePause } from '../lib/request.js';
import { createCheckpoint } from '../lib/checkpoint.js';
import type { CommonName } from '../lib/schema.js';
import { TAXA_PATH, loadTaxa, resolveCommonName, saveTaxa } from '../lib/taxa-file.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getLangKey(name: CommonName | undefined, lang: string): string | undefined {
  if (!name || typeof name === 'string') return undefined;
  return (name as Record<string, string>)[lang];
}

// ---------------------------------------------------------------------------
// Arg parsing
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);

function printUsage() {
  console.error(`${chalk.gray('Usage:')} npm run fetch-names --lang <code> [options]`);
  console.error(`${chalk.gray('Example:')} npm run fetch-names -- --lang fr`);
  console.error(`${chalk.gray('Example:')} npm run fetch-names -- --lang fr --only-missing`);
  console.error();
  console.error(`${chalk.gray('Options:')}`);
  console.error(`  --lang <code>       BCP-47 language code to fetch (required, e.g. fr, de, es)`);
  console.error(`  --only-missing      Skip species that already have the target lang key`);
  console.error(`  --check             Report results without writing`);
  console.error(`  --fresh             Ask again instead of using cached answers`);
  console.error(`  --delay <ms>        Delay between API requests (default: 500)`);
  console.error(`  --max <count>       Maximum number of species to process (for testing)`);
}

function parseArgs(cliArgs: string[]): {
  lang: string;
  delay: number;
  maxSpecies?: number;
  onlyMissing: boolean;
  checkMode: boolean;
  fresh: boolean;
} | null {
  let lang: string | undefined;
  let delay = 500;
  let maxSpecies: number | undefined;
  let onlyMissing = false;
  let checkMode = false;
  let fresh = false;

  for (let i = 0; i < cliArgs.length; i++) {
    if (cliArgs[i] === '--lang' && cliArgs[i + 1]) {
      lang = cliArgs[i + 1];
      i++;
    } else if (cliArgs[i] === '--delay' && cliArgs[i + 1]) {
      delay = parseInt(cliArgs[i + 1], 10);
      i++;
    } else if (cliArgs[i] === '--max' && cliArgs[i + 1]) {
      maxSpecies = parseInt(cliArgs[i + 1], 10);
      i++;
    } else if (cliArgs[i] === '--only-missing') {
      onlyMissing = true;
    } else if (cliArgs[i] === '--check') {
      checkMode = true;
    } else if (cliArgs[i] === '--fresh') {
      fresh = true;
    }
  }

  if (!lang) {
    console.error(chalk.red('❌ Error: --lang <code> is required'));
    printUsage();
    return null;
  }

  return { lang, delay, maxSpecies, onlyMissing, checkMode, fresh };
}

// ---------------------------------------------------------------------------
// Pack loader
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

export async function main(cliArgs = args): Promise<number> {
  const parsed = parseArgs(cliArgs);

  if (!parsed) {
    return 1;
  }

  const { lang, delay: requestDelay, maxSpecies, onlyMissing, checkMode, fresh } = parsed;
  const taxaFile = loadTaxa();

  console.log(chalk.blue(`🔍 Fetching ${lang.toUpperCase()} names from Wikipedia...`));
  console.log(`${chalk.gray('Language:')} ${lang}  |  ${chalk.gray('Request delay:')} ${requestDelay}ms`);
  if (onlyMissing) {
    console.log(`${chalk.gray('Mode:')} Only missing names (--only-missing)`);
  }
  console.log();

  const allSpecies = taxaFile.taxa;
  const speciesToProcess = allSpecies.slice(0, maxSpecies ?? allSpecies.length);

  console.log(`${chalk.gray('Processing:')} ${speciesToProcess.length} species`);
  console.log();

  const rateLimiter = new RateLimiter(requestDelay);
  const client = new RequestClient({ readCache: true, writeCache: !checkMode, fresh, pause: sitePause, retryNetwork: true });

  let fetched = 0;
  let notFound = 0;
  let unavailable = 0;
  let skipped = 0;
  let alreadyHad = 0;
  const checkpoint = createCheckpoint(() => saveTaxa(taxaFile));

  for (let i = 0; i < speciesToProcess.length; i++) {
    const species = speciesToProcess[i];
    const progress = `[${i + 1}/${speciesToProcess.length}]`;
    const displayName = resolveCommonName(species.common_name);

    // Skip if no names at all
    if (!species.latin_name && !species.common_name) {
      console.log(`${chalk.yellow(progress)} ${chalk.gray('⊘')} Skipped: ${species.id} (no names)`);
      skipped++;
      continue;
    }

    // Skip if already has the lang key and --only-missing
    if (onlyMissing && getLangKey(species.common_name, lang)) {
      console.log(`${chalk.gray(progress)} ${chalk.gray('✓')} Already has ${lang}: ${displayName}`);
      alreadyHad++;
      continue;
    }

    let changed = false;
    try {
      process.stdout.write(
        `${chalk.cyan(progress)} ${displayName.padEnd(30, ' ')} → `,
      );

      const result = await rateLimiter.execute(() =>
        fetchLangName(species.latin_name, displayName, lang, client)
      );

      if (result) {
        console.log(`${lang.toUpperCase()}: ${chalk.green(result)}  ✓`);

        // Upgrade plain string → multilingual object if needed
        if (!checkMode) {
          if (typeof species.common_name === 'string') {
            species.common_name = { en: species.common_name, [lang]: result };
          } else {
            species.common_name = { ...species.common_name, [lang]: result };
          }
          changed = true;
        }

        fetched++;
      } else {
        console.log(chalk.yellow('✗ No name found'));
        notFound++;
      }
    } catch (error) {
      console.log(chalk.red('✗ Error'));
      console.error(chalk.red(`  ${error instanceof Error ? error.message : String(error)}`));
      unavailable++;
    }
    if (changed) checkpoint.changed();
  }

  checkpoint.flush();
  console.log();
  console.log(chalk.bold('Summary:'));
  console.log(`${chalk.green('✓ Found:')} ${fetched}`);
  console.log(`${chalk.yellow(`✗ Not found:`)}        ${notFound}/${speciesToProcess.length - skipped - alreadyHad}`);
  console.log(`${chalk.red('? Could not ask:')} ${unavailable}`);
  if (alreadyHad > 0) {
    console.log(`${chalk.blue(`→ Already had ${lang}:`)}  ${alreadyHad}/${speciesToProcess.length}`);
  }
  console.log(`${chalk.gray(`⊘ Skipped:`)}          ${skipped}/${speciesToProcess.length}`);

  if (fetched === 0 || checkMode) {
    console.log();
    console.log(chalk.gray('Nothing to write — pack unchanged.'));
    return unavailable > 0 ? 1 : 0;
  }

  console.log();
  console.log(chalk.green('✓ Pack updated:'));
  console.log(`  ${path.relative(process.cwd(), TAXA_PATH)}`);
  console.log(`  ${chalk.cyan(fetched)} ${lang} names written to common_name.${lang}`);
  return unavailable > 0 ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(code => { process.exitCode = code; }).catch(error => {
    console.error(chalk.red('❌ Unexpected error:'));
    console.error(chalk.gray(error instanceof Error ? error.message : String(error)));
    process.exitCode = 1;
  });
}
