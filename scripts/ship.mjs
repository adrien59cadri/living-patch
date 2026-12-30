// `npm run ship -- <pull request>`, for Claude Cloud: needs a passed review by another than the worker, waits for the checks, merges the very commit that passed, and brings this branch up to date.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { reviewProblem } from './agents.mjs';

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
export const pullRequestComments = (number, request = api) =>
  request('--paginate', '--slurp', `${REPO}/issues/${number}/comments?per_page=100`).flat();

export async function main(number, { request = api, run = read, wait = sleep } = {}) {
  if (!/^\d+$/.test(number ?? '')) throw new Error('Use: npm run ship -- <pull request>');
  const pull = request(`${REPO}/pulls/${number}`);
  const { head: { sha }, draft, state } = pull;
  if (draft || state !== 'open') throw new Error(`#${number} is ${draft ? 'a draft' : state}`);
  const files = request(`${REPO}/pulls/${number}/files?per_page=100`).map(f => f.filename);
  const checkReview = () => {
    const problem = reviewProblem(pull, pullRequestComments(number, request), files.length < 100 ? files : ['many']);
    if (problem) throw new Error(problem);
  };
  checkReview();
  const end = Date.now() + MOST_MINUTES * 60_000;
  for (;;) {
    const verdict = verdictOf(request(`${REPO}/commits/${sha}/check-runs?per_page=100`).check_runs);
    if (verdict === 'passed') break;
    if (verdict !== 'waiting') throw new Error(verdict);
    if (Date.now() > end) throw new Error(`Still waiting after ${MOST_MINUTES} minutes`);
    await wait(EVERY_SECONDS * 1000);
  }
  checkReview();
  // GitHub refuses when the pull request has moved on to another commit
  request('-X', 'PUT', `${REPO}/pulls/${number}/merge`, '-f', 'merge_method=merge', '-f', `sha=${sha}`);
  console.log(`Merged #${number} at ${sha.slice(0, 7)}`);
  run('git', ['fetch', '-q', 'origin', 'main']);
  run('git', ['merge', '-q', '--no-edit', 'origin/main']);
  if (run('git', ['branch', '--show-current']) !== 'main') run('git', ['push', '-q']);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2]).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
