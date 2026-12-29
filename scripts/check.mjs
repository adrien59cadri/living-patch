// `npm run check`: every check before a pull request, side by side, with one line for each. Only a failed one shows its output.
// Skips what a change since `main` can't affect. `npm run check -- --all` skips nothing, and GitHub always runs everything.
import { execFileSync, spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

/** Files that only the checks of documents and instructions read */
const isProse = file => /^(docs|\.claude)\//.test(file) || /^[^/]+\.md$/.test(file) || file.endsWith('.instructions.md');

/** Tests that play many games to judge how hard they are. They say little about whether a change works */
const BALANCE_LATER = ['--', '--', '--exclude', '**/*.balance.test.ts'];

/** The checks for these files, in groups that run one after another. Within a group they run together. */
export function checksFor(files) {
  const always = ['check:instructions', 'check:docs'];
  if (files && files.every(isProse)) return [always];
  // The tests keep every core busy, so they come after the others
  return [[...always, 'pack:validate', 'lint', 'test:data', 'build'], ['test']];
}

function changedFiles() {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean);
  try {
    const [base] = git('merge-base', 'origin/main', 'HEAD');
    // Without renames, a file that moves counts at both its old and its new place
    return [...git('diff', '--name-only', '--no-renames', base), ...git('ls-files', '--others', '--exclude-standard', '--full-name', ':/')];
  } catch {
    return undefined; // No `main` to compare with
  }
}

function run(name, more = []) {
  const start = Date.now();
  return new Promise(resolve => {
    const child = spawn('npm', ['run', '--silent', name, ...more], { shell: process.platform === 'win32' });
    let output = '';
    child.stdout.on('data', data => { output += data; });
    child.stderr.on('data', data => { output += data; });
    child.on('error', error => { output += error; resolve(false); });
    child.on('close', code => {
      console.log(`${code === 0 ? '✓' : '✗'} ${name} (${Math.round((Date.now() - start) / 1000)} s)`);
      if (code !== 0) console.error(output);
      resolve(code === 0);
    });
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const isAll = process.argv.includes('--all');
  const groups = checksFor(isAll ? undefined : changedFiles());
  if (groups.length === 1) console.log('Only documents changed, so the app and data checks are left to GitHub.');
  else if (!isAll) console.log('How hard the daily patches are (*.balance.test.ts) is left to GitHub.');
  const passed = [];
  for (const group of groups) passed.push(...await Promise.all(group.map(name => run(name, name === 'test' && !isAll ? BALANCE_LATER : []))));
  if (passed.includes(false)) process.exitCode = 1;
  else console.log('All checks passed');
}
