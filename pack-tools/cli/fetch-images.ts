#!/usr/bin/env node

/**
 * Fetch Wikipedia images for species in a pack
 *
 * Usage: npm run fetch-images [options]
 * Example: npm run fetch-images
 * Example: npm run fetch-images -- --only-missing
 * Example: npm run fetch-images -- --check (verify without modifying)
 *
 * Scrapes Wikipedia for species images, extracts Wikimedia Commons URLs
 * and author information, and writes directly to species.image properties
 */

import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import { scrapeCommonsImage } from '../lib/wikipedia-scraper.js';
import { assessCommonsPhoto, commonsFileLink, fetchCommonsPhoto, fetchCommonsPhotos, type CommonsPhoto } from '../lib/commons.js';
import { RateLimiter } from '../lib/rate-limiter.js';
import { RequestClient, sitePause } from '../lib/request.js';
import { createCheckpoint } from '../lib/checkpoint.js';
import { TAXA_PATH, loadTaxa, resolveCommonName, saveTaxa } from '../lib/taxa-file.js';

const args = process.argv.slice(2);

// Author values that are known placeholders and should be re-fetched
const BAD_AUTHORS = new Set(['Wikimedia Commons', 'Photographer', 'photographer']);
const hasBadAuthor = (author: string | undefined): boolean => {
  if (!author) return true;
  if (BAD_AUTHORS.has(author)) return true;
  if (author.toLowerCase().startsWith('no machine-readable author')) return true;
  if (author.toLowerCase().startsWith('this file is lacking')) return true;
  return false;
};

/**
 * Print usage information
 */
function printUsage() {
  console.error(`${chalk.gray('Usage:')} npm run fetch-images [options]`);
  console.error(`${chalk.gray('Example:')} npm run fetch-images`);
  console.error(`${chalk.gray('Example:')} npm run fetch-images -- --only-missing`);
  console.error(`${chalk.gray('Example:')} npm run fetch-images -- --fix-authors`);
  console.error(`${chalk.gray('Example:')} npm run fetch-images -- --check`);
  console.error();
  console.error(`${chalk.gray('Options:')}`);
  console.error(`  --check             Verify images for correctness without modifying pack`);
  console.error(`  --only-missing      Skip species that already have images (update mode)`);
  console.error(`  --fix-authors       Re-fetch only species with missing or placeholder authors`);
  console.error(`  --credits           Check credits of the existing photos without changing the photo`);
  console.error(`  --fresh             Ask again instead of using cached answers`);
  console.error(`  --delay <ms>        Delay between requests in milliseconds (default: 1000)`);
  console.error(`  --max <count>       Maximum number of species to process (for testing)`);
}

/**
 * Parse command line arguments
 */
function parseArgs(cliArgs: string[]): {
  delay: number;
  maxSpecies?: number;
  onlyMissing: boolean;
  fixAuthors: boolean;
  credits: boolean;
  fresh: boolean;
  checkMode: boolean;
} | null {
  let delay = 1000;
  let maxSpecies: number | undefined;
  let onlyMissing = false;
  let fixAuthors = false;
  let credits = false;
  let fresh = false;
  let checkMode = false;

  for (let i = 0; i < cliArgs.length; i++) {
    if (cliArgs[i] === '--delay' && cliArgs[i + 1]) {
      delay = parseInt(cliArgs[i + 1], 10);
      i++;
    } else if (cliArgs[i] === '--max' && cliArgs[i + 1]) {
      maxSpecies = parseInt(cliArgs[i + 1], 10);
      i++;
    } else if (cliArgs[i] === '--only-missing') {
      onlyMissing = true;
    } else if (cliArgs[i] === '--fix-authors') {
      fixAuthors = true;
    } else if (cliArgs[i] === '--credits') {
      credits = true;
    } else if (cliArgs[i] === '--fresh') {
      fresh = true;
    } else if (cliArgs[i] === '--check') {
      checkMode = true;
    }
  }

  if (credits && onlyMissing) {
    console.error(chalk.red('--credits cannot be combined with --only-missing'));
    return null;
  }
  return { delay, maxSpecies, onlyMissing, fixAuthors, credits, fresh, checkMode };
}

/**
 * Main function
 */
export async function main(cliArgs = args): Promise<number> {
  const parsed = parseArgs(cliArgs);

  if (!parsed) {
    return 1;
  }

  const { delay: requestDelay, maxSpecies, onlyMissing, fixAuthors, credits, fresh, checkMode } = parsed;
  const taxaFile = loadTaxa();

  console.log(chalk.blue('🔍 Checking Wikipedia images...'));
  console.log(`${chalk.gray('Request delay:')} ${requestDelay}ms`);
  if (checkMode) {
    console.log(`${chalk.gray('Mode:')} Check mode (read-only, no modifications)`);
  }
  if (onlyMissing) {
    console.log(`${chalk.gray('Mode:')} Only missing images (--only-missing)`);
  }
  if (fixAuthors) {
    console.log(`${chalk.gray('Mode:')} Fix placeholder authors (--fix-authors)`);
  }
  if (credits) console.log(`${chalk.gray('Mode:')} Check credits for existing photos (--credits)`);
  console.log();

  // Collect all species
  const allSpecies = taxaFile.taxa;
  const speciesCount = Math.min(allSpecies.length, maxSpecies || allSpecies.length);
  const speciesToProcess = allSpecies.slice(0, speciesCount);

  console.log(`${chalk.gray('Processing:')} ${speciesToProcess.length} species`);
  console.log();

  // Initialize rate limiter
  const rateLimiter = new RateLimiter(requestDelay);
  const client = new RequestClient({
    readCache: true, writeCache: !checkMode, fresh, pause: sitePause, retryNetwork: true,
    onRetry: (host, status, waitMs) => console.log(`\n${host} answered ${status}; waiting ${waitMs / 1000}s before retrying.`),
  });

  // Track results
  let successfulImages = 0;
  const missingSpecies: string[] = [];
  const unavailableSpecies: string[] = [];
  const reviewSpecies: string[] = [];
  const skippedSpecies: string[] = [];
  let alreadyHadImages = 0;
  const checkpoint = createCheckpoint(() => saveTaxa(taxaFile));
  const creditResults = new Map<number, CommonsPhoto | null | Error>();

  // Process each species
  for (let i = 0; i < speciesToProcess.length; i++) {
    if (credits && i % 50 === 0) {
      creditResults.clear();
      const links: string[] = [];
      const indexes: number[] = [];
      for (let j = i; j < Math.min(i + 50, speciesToProcess.length); j++) {
        const candidate = speciesToProcess[j];
        if (!candidate.image?.url || (!candidate.latin_name && !candidate.common_name)
          || (fixAuthors && !hasBadAuthor(candidate.image.author))) continue;
        try {
          links.push(commonsFileLink(candidate.image.url));
          indexes.push(j);
        } catch (error) {
          creditResults.set(j, error instanceof Error ? error : new Error(String(error)));
        }
      }
      if (links.length) {
        console.log(`Checking Commons credits for ${links.length} files...`);
        try {
          const photos = await rateLimiter.execute(() => fetchCommonsPhotos(links, client));
          indexes.forEach((index, offset) => creditResults.set(index, photos[offset]));
        } catch (error) {
          const failure = error instanceof Error ? error : new Error(String(error));
          indexes.forEach(index => creditResults.set(index, failure));
        }
      }
    }
    const species = speciesToProcess[i];
    const progress = `[${i + 1}/${speciesToProcess.length}]`;

    // Skip if --only-missing is set and species already has an image
    if (onlyMissing && species.image?.url) {
      console.log(`${chalk.gray(progress)} ${chalk.gray('✓')} Already has image: ${resolveCommonName(species.common_name)}`);
      alreadyHadImages++;
      continue;
    }

    // Skip if --fix-authors is set and this species already has a valid author
    if (fixAuthors && species.image?.url && !hasBadAuthor(species.image?.author)) {
      alreadyHadImages++;
      continue;
    }

    if (credits && !species.image?.url) {
      console.log(`${chalk.yellow(progress)} ${chalk.gray('⊘')} No existing photo: ${species.id}`);
      missingSpecies.push(species.id);
      continue;
    }

    // Skip if no names to search with
    if (!species.latin_name && !species.common_name) {
      console.log(`${chalk.yellow(progress)} ${chalk.gray('⊘')} Skipped: ${species.id} (no names)`);
      skippedSpecies.push(species.id);
      continue;
    }

    let changed = false;
    try {
      const action = checkMode ? 'Checking' : 'Searching';
      process.stdout.write(`${chalk.cyan(progress)} ${action} for ${resolveCommonName(species.common_name)}... `);

      let imageData: CommonsPhoto | null;
      if (credits) {
        const result = creditResults.get(i);
        if (result === undefined) throw new Error(`No Commons result for ${species.id}`);
        if (result instanceof Error) throw result;
        imageData = result;
      } else {
        imageData = await rateLimiter.execute(() => fixAuthors && species.image?.url
          ? fetchCommonsPhoto(commonsFileLink(species.image.url), client)
          : scrapeCommonsImage(species.latin_name, resolveCommonName(species.common_name), client));
      }

      if (imageData) {
        const assessment = assessCommonsPhoto(imageData);
        if (assessment.status === 'review') {
          console.log(chalk.yellow(`? Needs a person: ${assessment.reasons.join(', ')}`));
          reviewSpecies.push(`${species.id}: ${assessment.reasons.join(', ')}`);
          continue;
        }
        console.log(chalk.green('✓ Found'));
        // Only write to species object if NOT in check mode
        if (!checkMode) {
          species.image = { ...assessment.image, ...((credits || fixAuthors) && species.image?.url ? { url: species.image.url } : {}) };
          changed = true;
        }
        successfulImages++;
      } else {
        console.log(chalk.yellow('✗ Not found'));
        missingSpecies.push(species.id);
      }
    } catch (error) {
      console.log(chalk.red('✗ Error'));
      console.error(chalk.red(`  Error: ${error instanceof Error ? error.message : String(error)}`));
      unavailableSpecies.push(species.id);
    }
    if (changed) checkpoint.changed();
  }

  checkpoint.flush();
  console.log();
  console.log(chalk.bold('Summary:'));
  console.log(`${chalk.green('✓ Found:')} ${successfulImages}`);
  if (alreadyHadImages > 0) {
    console.log(`${chalk.blue('→ Already had images:')} ${alreadyHadImages}/${speciesToProcess.length}`);
  }
  console.log(`${chalk.yellow('✗ Not found:')} ${missingSpecies.length}`);
  console.log(`${chalk.red('? Could not ask:')} ${unavailableSpecies.length}`);
  console.log(`${chalk.yellow('? Needs a person:')} ${reviewSpecies.length}`);
  for (const item of reviewSpecies) console.log(`  ${item}`);
  console.log(`${chalk.gray('⊘ Skipped:')} ${skippedSpecies.length}/${speciesToProcess.length}`);

  // In check mode, don't write back to file
  if (checkMode) {
    console.log();
    console.log(chalk.green('✓ Check complete (no modifications):'));
    console.log(`  ${chalk.cyan(successfulImages)} images found`);
    if (alreadyHadImages > 0) {
      console.log(`  ${chalk.blue(alreadyHadImages)} species with images skipped (already complete)`);
    }
    if (missingSpecies.length > 0) {
      console.log(`  ${chalk.yellow(missingSpecies.length)} species missing images`);
    }
    return unavailableSpecies.length > 0 ? 1 : 0;
  }

  if (successfulImages > 0) {
    console.log();
    console.log(chalk.green(credits || fixAuthors ? '✓ Pack updated with photo credits:' : '✓ Pack updated with images:'));
    console.log(`  ${path.relative(process.cwd(), TAXA_PATH)}`);
    console.log(`  ${chalk.cyan(successfulImages)} ${credits || fixAuthors ? 'photo credits updated' : 'images added'}`);
    if (onlyMissing && alreadyHadImages > 0) {
      console.log(`  ${chalk.blue(alreadyHadImages)} species already had images (skipped)`);
    }
  }
  return unavailableSpecies.length > 0 ? 1 : 0;
}

// Run main
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(code => { process.exitCode = code; }).catch(error => {
    console.error(chalk.red('❌ Unexpected error:'));
    console.error(chalk.gray(error instanceof Error ? error.message : String(error)));
    process.exitCode = 1;
  });
}
