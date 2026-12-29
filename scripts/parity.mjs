// `npm run parity`: plays the same deals and moves on `main` and here, in every place, and stops at the first difference.
// `-- <place>` for one place, or `daily`. `--from <commit>` compares with another commit. `--any` also plays every legal move at random.
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** What to run: the daily patches, and each place in both kinds of long game */
export function jobsFor(places, only, any = false) {
  const daily = [['daily']];
  if (only === 'daily') return daily;
  if (only && !places.includes(only)) throw new Error(`No place ${only}. There are ${places.join(', ')}, or daily`);
  const long = (only ? [only] : places).flatMap(p => ['longGameIn', 'wildGameIn'].map(mode => [p, mode, ...(any ? ['any'] : [])]));
  return only ? long : [...daily, ...long];
}

/** The places in the packs that the app bundles. Drafts have none that can be compared */
function placesIn(root) {
  const folder = join(root, 'pack-tools/packs');
  return readdirSync(folder).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(join(folder, f), 'utf8')))
    .filter(p => !p.metadata?.draft).flatMap(p => (p.decks ?? []).map(d => d.id));
}

async function main() {
  const { values, positionals: [only] } = parseArgs({ allowPositionals: true, options: { from: { type: 'string', default: 'origin/main' }, any: { type: 'boolean', default: false } } });
  const here = resolve('.');
  const base = join(mkdtempSync(join(tmpdir(), 'parity-')), 'main');
  const git = (...args) => execFileSync('git', args, { stdio: ['ignore', 'ignore', 'inherit'] });
  git('worktree', 'add', '--detach', base, values.from);
  try {
    // 'junction' needs no special rights on Windows
    for (const part of ['.', 'app', 'pack-tools']) symlinkSync(join(here, part, 'node_modules'), join(base, part, 'node_modules'), 'junction');
    const jobs = jobsFor(placesIn(base), only, values.any);
    let failed = false;
    const work = async () => {
      for (let job; !failed && (job = jobs.shift());) {
        const start = Date.now();
        const { code, output } = await new Promise(done => {
          const child = spawn('npx', ['tsx', 'sim/audit/parity.ts', base, ...job], { cwd: join(here, 'app'), shell: process.platform === 'win32' });
          let output = '';
          child.stdout.on('data', d => { output += d; });
          child.stderr.on('data', d => { output += d; });
          child.on('error', error => done({ code: 1, output: String(error) }));
          child.on('close', code => done({ code, output }));
        });
        console.log(`${code === 0 ? '✓' : '✗'} ${job.join(' ')} (${Math.round((Date.now() - start) / 1000)} s)`);
        if (code !== 0) { failed = true; console.error(output.slice(-4000)); }
      }
    };
    await Promise.all(Array.from({ length: availableParallelism() }, work));
    if (failed) process.exitCode = 1;
    else console.log(`Same games as ${values.from}`);
  } finally {
    // Take the links out first, so that nothing in them is ever deleted
    for (const part of ['.', 'app', 'pack-tools']) rmSync(join(base, part, 'node_modules'), { force: true });
    git('worktree', 'remove', '--force', base);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
