#!/usr/bin/env node

/**
 * Checks the data against the outside world. Changes nothing. Exits with 1 when something is wrong.
 *
 *   npm run check:online                      # everything (about 8 minutes the first time)
 *   npm run check:online -- quotes names      # only some: quotes, names, ranges, status
 *   npm run check:online -- --changed main    # quotes: only those that are not in that branch or commit
 *   npm run check:online -- --fresh           # do not use pages kept from an earlier run (they last 30 days)
 *   npm run check:online -- --strict          # a warning counts as wrong too
 *
 *   quotes   is each quote still on the page it cites, word for word?
 *   names    does GBIF know each scientific name, and as the same kind of life?
 *   ranges   has iNaturalist a confirmed record of each species in the region of its guide?
 *   status   is each conservation status the IUCN's, as Wikipedia has it?
 */

import { execFileSync } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import { loadDataset } from '../lib/dataset.js';
import { PLACES, claimsOf, hasFailed, hasQuote, isBlocked, isSpeciesName, iucnIn, judgeName, summarizeFindings, wordsOf } from '../lib/online-check.js';
import type { Finding, GbifMatch } from '../lib/online-check.js';
import { delay } from '../lib/rate-limiter.js';
import { userAgent } from '../lib/wikipedia-scraper.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cacheDir = path.join(root, '.cache', 'pages');
const CACHE_DAYS = 30;
const TRIES = 3;
/** Between two pages of one site. Different sites are read at the same time */
const PAUSE = 700;
const WIKIPEDIA_PAUSE = 1500;

const CHECKS = ['quotes', 'names', 'ranges', 'status'] as const;
type Check = (typeof CHECKS)[number];
const args = process.argv.slice(2);
const changedAt = args.indexOf('--changed');
const since = changedAt >= 0 ? args[changedAt + 1] : null;
const words = args.filter((a, i) => !a.startsWith('--') && (changedAt < 0 || i !== changedAt + 1));

const { taxa, interactions, packs, errors } = loadDataset(root);
if (errors.length > 0) {
  console.error(chalk.red('The data is not valid. Run npm run pack:validate first'));
  process.exit(2);
}

async function ask(url: string, init: RequestInit = {}): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { ...init, headers: { 'User-Agent': userAgent(), ...init.headers }, signal: AbortSignal.timeout(30_000) });
      if (response.ok || attempt === TRIES || ![429, 500, 502, 503, 504].includes(response.status)) return response;
      const asked = Number(response.headers.get('retry-after')) * 1000;
      await delay(Math.min(asked > 0 ? asked : 8000 * attempt, 60_000));
    } catch (error) {
      if (attempt === TRIES) throw error;
      await delay(3000 * attempt);
    }
  }
}

async function askJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await ask(url, init);
  if (!response.ok) throw new Error(`${new URL(url).host} answered ${response.status}`);
  return (await response.json()) as T;
}

/** The words of a page or PDF, from an earlier run when there is one */
export async function read(url: string, options = { fresh: args.includes('--fresh'), checkMode: args.includes('--check') }): Promise<{ text: string; asked: boolean }> {
  const file = path.join(cacheDir, `${createHash('sha1').update(url).digest('hex')}.txt`);
  const age = fs.existsSync(file) ? (Date.now() - fs.statSync(file).mtimeMs) / 86_400_000 : Infinity;
  if (!options.fresh && age < CACHE_DAYS) return { text: fs.readFileSync(file, 'utf-8'), asked: false };
  const response = await ask(url.split('#')[0]);
  if (!response.ok) throw new Error(`answered ${response.status}`);
  const body = Buffer.from(await response.arrayBuffer());
  let text: string;
  if (body.subarray(0, 4).toString() === '%PDF') {
    try {
      text = execFileSync('pdftotext', ['-', '-'], { input: body, maxBuffer: 1e8 }).toString();
    } catch {
      throw new Error('is a PDF, and pdftotext (poppler-utils) could not read it');
    }
  } else text = wordsOf(body.toString('utf-8'));
  if (isBlocked(text)) throw new Error('sent no real page. It may shut out scripts: look at it in a browser');
  if (!options.checkMode) {
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(file, text);
  }
  return { text, asked: true };
}

async function quotes(): Promise<Finding[]> {
  let claims = claimsOf({ taxa, interactions, packs });
  if (since) {
    const files = ['pack-tools/taxa.json', 'pack-tools/interactions.json', ...packs.map(p => `pack-tools/packs/${p.file}`)];
    const before = files.map(f => {
      try { return execFileSync('git', ['show', `${since}:${f}`], { cwd: path.join(root, '..'), maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch { return ''; }
    }).join('');
    if (!before) throw new Error(`there is no ${since} to compare with`);
    claims = claims.filter(({ evidence: e }) => !before.includes(JSON.stringify(e.url)) || (e.quote && !before.includes(JSON.stringify(e.quote))));
  }
  const found: Finding[] = [];
  const bySite = new Map<string, Set<string>>();
  for (const { evidence: { url } } of claims) {
    const { host } = new URL(url);
    bySite.set(host, (bySite.get(host) ?? new Set()).add(url));
  }
  const pages = new Map<string, string>();
  await Promise.all([...bySite].map(async ([host, urls]) => {
    for (const url of urls) {
      try {
        const { text, asked } = await read(url);
        pages.set(url, text);
        if (asked) await delay(host.endsWith('wikipedia.org') ? WIKIPEDIA_PAUSE : PAUSE);
      } catch (error) {
        const why = error instanceof Error ? error.message : String(error);
        // A page that is gone is wrong. One that is busy, or shuts out scripts, may be fine
        found.push({ level: /answered (404|410)/.test(why) ? 'error' : 'unavailable', text: `${url} ${why}` });
      }
    }
  }));
  let checked = 0;
  for (const { what, evidence: { url, quote } } of claims) {
    const page = pages.get(url);
    if (page === undefined || !quote) continue;
    checked++;
    if (!hasQuote(page, quote)) found.push({ level: 'error', text: `${what}: not on ${url}: "${quote}"` });
  }
  const blocked = found.filter(f => /answered (401|403|429)|sent no real page/.test(f.text)).length;
  console.log(`  ${blocked} pages blocked or rate limited, ${found.filter(f => /answered (404|410)/.test(f.text)).length} gone`);
  console.log(`  ${claims.length} sources on ${pages.size} pages, ${checked} quotes looked up, ${claims.filter(c => !c.evidence.quote).length} without a quote`);
  return found;
}

async function names(): Promise<Finding[]> {
  const species = taxa.filter(t => isSpeciesName(t.latin_name));
  const found: Finding[] = [];
  const queue = [...species];
  await Promise.all(Array.from({ length: 5 }, async () => {
    for (let t = queue.shift(); t; t = queue.shift()) {
      const url = `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(t.latin_name)}`;
      let match = await askJson<GbifMatch>(url);
      // A tree name can have equally good matches in different kingdoms (Salix alba).
      if (match.matchType === 'NONE' && t.form === 'tree') match = await askJson<GbifMatch>(url + '&kingdom=Plantae');
      const finding = judgeName(t, match);
      if (finding) found.push(finding);
    }
  }));
  console.log(`  ${species.length} names looked up, ${taxa.length - species.length} are wider groups`);
  return found;
}

const GROUPS = ['Aves', 'Mammalia', 'Reptilia', 'Amphibia', 'Actinopterygii', 'Plantae'];

async function ranges(): Promise<Finding[]> {
  const latin = new Map(taxa.map(t => [t.id, t.latin_name]));
  const found: Finding[] = [];
  for (const { region, species } of packs.filter(p => p.pack.metadata.status !== 'draft').flatMap(p => p.pack.guides)) {
    const places = PLACES[region];
    if (!places) { found.push({ level: 'warning', text: `${region}: add its iNaturalist places to PLACES in lib/online-check.ts` }); continue; }
    const recorded = new Set<string>();
    // Two at a time: iNaturalist asks for no more than one question a second
    const groups = [...GROUPS];
    await Promise.all([0, 1].map(async () => { for (let group = groups.shift(); group; group = groups.shift()) {
      for (let page = 1, more = true; more && page <= 20; page++) {
        const query = new URLSearchParams({ place_id: places.join(), quality_grade: 'research', hrank: 'species', iconic_taxa: group, per_page: '500', page: String(page) });
        const answer = await askJson<{ total_results: number; results: { taxon: { name: string } }[] }>(`https://api.inaturalist.org/v1/observations/species_counts?${query}`);
        answer.results.forEach(r => recorded.add(r.taxon.name.toLowerCase()));
        more = page * 500 < answer.total_results;
        await delay(1000);
      }
    } }));
    // Insects, fungi and other small life are too poorly recorded for a gap to mean anything
    const checked = species.filter(s => /^(bird|mammal|reptile|amphibian|fish|plant)_/.test(s.id) && isSpeciesName(latin.get(s.id)!));
    for (const { id } of checked) {
      const name = latin.get(id)!.split(' ').slice(0, 2).join(' ').toLowerCase();
      if (recorded.has(name)) continue;
      // Lampreys and brown algae fall outside the bulk groups. Check the region
      // directly before trying alternate names, keeping the research-grade filter.
      const query = new URLSearchParams({ taxon_name: name, place_id: places.join(), quality_grade: 'research', per_page: '1' });
      const direct = await askJson<{ results: { taxon: { name: string } }[] }>(`https://api.inaturalist.org/v1/observations?${query}`);
      await delay(1000);
      if (direct.results.some(r => r.taxon.name.toLowerCase() === name)) continue;
      // It may go by another name there
      const { results } = await askJson<{ results: { name: string }[] }>(`https://api.inaturalist.org/v1/taxa?rank=species&per_page=3&q=${encodeURIComponent(name)}`);
      await delay(1000);
      if (!results.some(r => recorded.has(r.name.toLowerCase()))) found.push({ level: 'warning', text: `${id} "${latin.get(id)}": no confirmed record in ${region}. It may be rare, or live elsewhere` });
    }
    console.log(`  ${region}: ${checked.length} species looked up`);
  }
  return found;
}

interface WikiAnswer {
  query: {
    normalized?: { from: string; to: string }[]; redirects?: { from: string; to: string }[];
    pages: { title: string; revisions?: { slots: { main: { content: string } } }[] }[];
  };
}

async function status(): Promise<Finding[]> {
  const rated = taxa.filter(t => t.conservation_status);
  const found: Finding[] = [];
  for (let i = 0; i < rated.length; i += 40) {
    const batch = rated.slice(i, i + 40);
    const { query } = await askJson<WikiAnswer>('https://en.wikipedia.org/w/api.php', {
      method: 'POST',
      body: new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', redirects: '1', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: batch.map(t => t.latin_name).join('|') }),
    });
    const leadsTo = new Map([...(query.normalized ?? []), ...(query.redirects ?? [])].map(r => [r.from, r.to]));
    const pages = new Map(query.pages.map(p => [p.title, p.revisions?.[0].slots.main.content ?? '']));
    for (const t of batch) {
      let title = t.latin_name;
      for (let hops = 0; hops < 5 && leadsTo.has(title); hops++) title = leadsTo.get(title)!;
      const now = iucnIn(pages.get(title) ?? '');
      if (now === null) found.push({ level: 'warning', text: `${t.id}: we say ${t.conservation_status}, but its Wikipedia page gives no IUCN status` });
      else if (now !== t.conservation_status) found.push({ level: 'error', text: `${t.id}: we say ${t.conservation_status}, Wikipedia says ${now}` });
    }
    await delay(WIKIPEDIA_PAUSE);
  }
  console.log(`  ${rated.length} statuses looked up`);
  return found;
}

const run: Record<Check, () => Promise<Finding[]>> = { quotes, names, ranges, status };
export async function main(): Promise<number> {
  const unknown = [...words.filter(w => !CHECKS.includes(w as Check)), ...args.filter(a => a.startsWith('--') && !['--changed', '--fresh', '--strict', '--check'].includes(a))];
  if (unknown.length > 0 || (changedAt >= 0 && !since)) {
    console.error(chalk.red(unknown.length > 0 ? `Unknown: ${unknown.join(', ')}. Checks are ${CHECKS.join(', ')}` : '--changed needs a branch or commit'));
    return 2;
  }
  const wanted = words.length > 0 ? (words as Check[]) : CHECKS;
  const all: Finding[] = [];
  let isUnfinished = false;
  for (const check of wanted) {
    console.log(chalk.bold(check));
    let found: Finding[];
    try {
      found = await run[check]();
    } catch (error) {
      // One service being down says nothing about the data, but it must not look like a pass
      isUnfinished = true;
      found = [{ level: 'unavailable', text: `could not finish: ${error instanceof Error ? error.message : String(error)}` }];
    }
    for (const { level, text } of [...found].sort((a, b) => a.level.localeCompare(b.level) || a.text.localeCompare(b.text))) {
      console.log(level === 'error' ? chalk.red(`  ✗ ${text}`) : chalk.yellow(`  ⚠ ${text}`));
    }
    all.push(...found);
  }
  const summary = summarizeFindings(all);
  const { wrong, review, unavailable } = summary;
  console.log(`\n${wrong} wrong, ${review} to look at, ${unavailable} could not ask`);
  return hasFailed(summary, { isUnfinished, isStrict: args.includes('--strict') }) ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(code => { process.exitCode = code; }).catch(error => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
