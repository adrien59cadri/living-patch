// `npm run ship -- <pull request>`, for the reviewer: waits for the checks, merges the very commit that passed, and brings this branch up to date.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const REPO = 'repos/adrien59cadri/living-patch';
const EVERY_SECONDS = 15;
const MOST_MINUTES = 20;
/** As many as .github/workflows/ci.yml starts. Some appear later than others */
const CHECKS = 6;

/** 'passed', 'waiting', or the names of what failed */
export function verdictOf(checks) {
  const failed = checks.filter(c => c.status === 'completed' && c.conclusion !== 'success').map(c => c.name);
  if (failed.length) return `Failed: ${failed.join(', ')}`;
  return checks.length >= CHECKS && checks.every(c => c.status === 'completed') ? 'passed' : 'waiting';
}

const read = (command, args) => execFileSync(command, args, { encoding: 'utf8' }).trim();
const api = (...args) => JSON.parse(read('gh', ['api', ...args]));

async function main(number) {
  if (!/^\d+$/.test(number ?? '')) throw new Error('Use: npm run ship -- <pull request>');
  const { head: { sha }, draft, state } = api(`${REPO}/pulls/${number}`);
  if (draft || state !== 'open') throw new Error(`#${number} is ${draft ? 'a draft' : state}`);
  const end = Date.now() + MOST_MINUTES * 60_000;
  for (;;) {
    const verdict = verdictOf(api(`${REPO}/commits/${sha}/check-runs?per_page=100`).check_runs);
    if (verdict === 'passed') break;
    if (verdict !== 'waiting') throw new Error(verdict);
    if (Date.now() > end) throw new Error(`Still waiting after ${MOST_MINUTES} minutes`);
    await sleep(EVERY_SECONDS * 1000);
  }
  // GitHub refuses when the pull request has moved on to another commit
  api('-X', 'PUT', `${REPO}/pulls/${number}/merge`, '-f', 'merge_method=merge', '-f', `sha=${sha}`);
  console.log(`Merged #${number} at ${sha.slice(0, 7)}`);
  read('git', ['fetch', '-q', 'origin', 'main']);
  read('git', ['merge', '-q', '--ff-only', 'origin/main']);
  if (read('git', ['branch', '--show-current']) !== 'main') read('git', ['push', '-q']);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2]).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
