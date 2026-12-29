#!/usr/bin/env node

/**
 * Validate and fix broken/missing images in a pack
 *
 * Usage: npm run fix-broken-images [options]
 * Example: npm run fix-broken-images
 * Example: npm run fix-broken-images -- --check (verify without fixing)
 *
 * Validates all species images, identifies broken/missing ones, and fetches
 * fresh images from Wikipedia to replace them.
 */

import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import { scrapeCommonsImage } from '../lib/wikipedia-scraper.js';
import { assessCommonsPhoto } from '../lib/commons.js';
import { RateLimiter } from '../lib/rate-limiter.js';
import { RequestClient, sitePause } from '../lib/request.js';
import { createCheckpoint } from '../lib/checkpoint.js';
import { TAXA_PATH, loadTaxa, resolveCommonName, saveTaxa } from '../lib/taxa-file.js';

const args = process.argv.slice(2);

function printUsage() {
  console.error(`${chalk.gray('Usage:')} npm run fix-broken-images [options]`);
  console.error(`${chalk.gray('Example:')} npm run fix-broken-images`);
  console.error(`${chalk.gray('Example:')} npm run fix-broken-images -- --check`);
  console.error();
  console.error(`${chalk.gray('Options:')}`);
  console.error(`  --check             Verify broken images without fixing (read-only)`);
  console.error(`  --fresh             Ask again instead of using cached answers`);
  console.error(`  --delay <ms>        Delay between requests in milliseconds (default: 1000)`);
}

function parseArgs(cliArgs: string[]): {
  delay: number;
  checkMode: boolean;
  fresh: boolean;
} | null {
  let delay = 1000;
  let checkMode = false;
  let fresh = false;

  for (let i = 0; i < cliArgs.length; i++) {
    if (cliArgs[i] === '--delay' && cliArgs[i + 1]) {
      delay = parseInt(cliArgs[i + 1], 10);
      i++;
    } else if (cliArgs[i] === '--check') {
      checkMode = true;
    } else if (cliArgs[i] === '--fresh') {
      fresh = true;
    }
  }

  return { delay, checkMode, fresh };
}

export async function checkUrl(url: string, client = new RequestClient()): Promise<{ status: 'found' } | { status: 'missing' } | { status: 'unavailable'; reason: string }> {
  try {
    const res = await client.fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
    }, { cache: false });

    if (res.status >= 200 && res.status < 400) return { status: 'found' };
    if (res.status === 404 || res.status === 410) return { status: 'missing' };
    return { status: 'unavailable', reason: `HTTP ${res.status}` };
  } catch (error) {
    return { status: 'unavailable', reason: error instanceof Error ? error.message : String(error) };
  }
}

export function imageToSave(image: { url: string; author: string; source_url?: string; license?: string; license_url?: string; attribution?: string }) {
  return {
    url: image.url, author: image.author,
    ...(image.source_url ? { source_url: image.source_url } : {}),
    ...(image.license ? { license: image.license } : {}),
    ...(image.license_url ? { license_url: image.license_url } : {}),
    ...(image.attribution ? { attribution: image.attribution } : {}),
  };
}

export async function main(cliArgs = args): Promise<number> {
  const parsed = parseArgs(cliArgs);

  if (!parsed) {
    return 1;
  }

  const { delay: requestDelay, checkMode, fresh } = parsed;
  const taxaFile = loadTaxa();
  const client = new RequestClient({ readCache: true, writeCache: !checkMode, fresh, pause: sitePause, retryNetwork: true });

  console.log(chalk.blue('🔍 Validating and fixing broken images...'));
  if (checkMode) {
    console.log(`${chalk.gray('Mode:')} Check mode (read-only, no fixes)`);
  }
  console.log();

  const allSpecies = taxaFile.taxa;
  console.log(`${chalk.gray('Scanning:')} ${allSpecies.length} species`);
  console.log();

  // First pass: validate all images
  const brokenSpecies: typeof allSpecies = [];
  const missingSpecies: typeof allSpecies = [];
  const validSpecies: typeof allSpecies = [];
  const unavailableSpecies: typeof allSpecies = [];

  for (let i = 0; i < allSpecies.length; i++) {
    const species = allSpecies[i];
    const progress = `[${i + 1}/${allSpecies.length}]`;

    if (!species.image || !species.image.url) {
      console.log(`${chalk.yellow(progress)} ${chalk.gray('⊘')} Missing: ${resolveCommonName(species.common_name)}`);
      missingSpecies.push(species);
      continue;
    }

    process.stdout.write(`${chalk.cyan(progress)} Checking: ${resolveCommonName(species.common_name)}... `);
    const result = await checkUrl(species.image.url, client);

    if (result.status === 'found') {
      console.log(chalk.green('✓ OK'));
      validSpecies.push(species);
    } else if (result.status === 'missing') {
      console.log(chalk.red('✗ Broken'));
      brokenSpecies.push(species);
    } else {
      console.log(chalk.yellow(`? Could not check: ${result.reason}`));
      unavailableSpecies.push(species);
    }

    await new Promise(resolve => setTimeout(resolve, requestDelay));
  }

  console.log();
  console.log(chalk.bold('Validation Summary:'));
  console.log(`${chalk.green('✓ Valid:')} ${validSpecies.length}/${allSpecies.length}`);
  console.log(`${chalk.red('✗ Broken:')} ${brokenSpecies.length}/${allSpecies.length}`);
  console.log(`${chalk.yellow('⊘ Missing:')} ${missingSpecies.length}/${allSpecies.length}`);
  console.log(`${chalk.yellow('? Could not check:')} ${unavailableSpecies.length}/${allSpecies.length}`);

  const toFix = [...brokenSpecies, ...missingSpecies];

  if (toFix.length === 0) {
    console.log();
    if (unavailableSpecies.length > 0) {
      console.error(chalk.yellow('Some images could not be checked. Run again later.'));
      return 1;
    }
    console.log(chalk.green('✓ All images are valid!'));
    return 0;
  }

  console.log();
  console.log(chalk.blue(`🔄 Fetching fresh images for ${toFix.length} species...`));
  console.log(`${chalk.gray('Request delay:')} ${requestDelay}ms`);
  console.log();

  if (checkMode) {
    console.log(chalk.yellow('(Check mode: not fixing - use without --check to apply fixes)'));
    console.log();
  }

  const rateLimiter = new RateLimiter(requestDelay);

  let fixedCount = 0;
  let missingCount = 0;
  let unavailableCount = 0;
  const reviewSpecies: string[] = [];
  const checkpoint = createCheckpoint(() => saveTaxa(taxaFile));

  for (let i = 0; i < toFix.length; i++) {
    const species = toFix[i];
    const progress = `[${i + 1}/${toFix.length}]`;

    if (!species.latin_name && !species.common_name) {
      console.log(`${chalk.yellow(progress)} ${chalk.gray('⊘')} Skipped: ${species.id} (no names)`);
      continue;
    }

    let changed = false;
    try {
      process.stdout.write(`${chalk.cyan(progress)} Fetching for ${resolveCommonName(species.common_name)}... `);

      const imageData = await rateLimiter.execute(() =>
        scrapeCommonsImage(species.latin_name, resolveCommonName(species.common_name), client)
      );

      if (imageData) {
        const assessment = assessCommonsPhoto(imageData);
        if (assessment.status === 'review') {
          console.log(chalk.yellow(`? Needs a person: ${assessment.reasons.join(', ')}`));
          reviewSpecies.push(`${species.id}: ${assessment.reasons.join(', ')}`);
          continue;
        }
        console.log(chalk.green('✓ Found'));
        if (!checkMode) {
          species.image = imageToSave(assessment.image);
          changed = true;
        }
        fixedCount++;
      } else {
        console.log(chalk.yellow('✗ Not found on Wikipedia'));
        missingCount++;
      }
    } catch (error) {
      console.log(chalk.red('✗ Error'));
      console.error(chalk.red(`  Error: ${error instanceof Error ? error.message : String(error)}`));
      unavailableCount++;
    }
    if (changed) checkpoint.changed();
  }

  checkpoint.flush();
  console.log();
  console.log(chalk.bold('Fix Summary:'));
  console.log(`${chalk.green('✓ Found:')} ${fixedCount}`);
  console.log(`${chalk.yellow('✗ Not found:')} ${missingCount}`);
  console.log(`${chalk.red('? Could not ask:')} ${unavailableCount + unavailableSpecies.length}`);
  console.log(`${chalk.yellow('? Needs a person:')} ${reviewSpecies.length}`);
  for (const item of reviewSpecies) console.log(`  ${item}`);

  if (checkMode) {
    console.log();
    console.log(chalk.yellow('ℹ Check complete (no modifications made)'));
    return unavailableSpecies.length + unavailableCount > 0 ? 1 : 0;
  }

  if (fixedCount > 0) {
    console.log();
    console.log(chalk.green('✓ Pack updated with fresh images:'));
    console.log(`  ${path.relative(process.cwd(), TAXA_PATH)}`);
    console.log(`  ${chalk.green(fixedCount)} broken/missing images replaced`);
    if (missingCount > 0) {
      console.log(`  ${chalk.yellow(missingCount)} species still need manual images`);
    }
  }
  return unavailableSpecies.length + unavailableCount > 0 ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(code => { process.exitCode = code; }).catch(error => {
    console.error(chalk.red('❌ Unexpected error:'));
    console.error(chalk.gray(error instanceof Error ? error.message : String(error)));
    process.exitCode = 1;
  });
}
