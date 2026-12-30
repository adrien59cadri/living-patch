// `npm run task -- done <number> <pull request> "<short name>"` moves a finished task from docs/tasks.md to docs/tasks-done.md.
// `npm run task -- next` gives the next free number.
// `npm run task -- who` says who works on and who reviews each open pull request.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { REPO, reviewOf, workerOf } from './agents.mjs';

const FILE = 'docs/tasks.md';
const DONE = 'docs/tasks-done.md';

/** One more than the highest number in the table and among the tasks that are done */
export function nextNumber(text, done) {
  const numbers = [...text.matchAll(/^\| (\d+) \|/gm), ...done.matchAll(/^- (\d+) /gm)].map(([, n]) => Number(n));
  return Math.max(...numbers) + 1;
}

/** Takes out the row and the section, and opens each task that waited for this one alone. */
export function finish(text, number) {
  const row = new RegExp(`^\\| ${number} \\|.*\\n`, 'm');
  const section = new RegExp(`^## ${number}\\. [^]*?(?=^## |(?![^]))`, 'm');
  if (!row.test(text) || !section.test(text)) throw new Error(`Task ${number} needs a row and a section in ${FILE}`);
  return text
    .replace(row, '')
    .replace(section, '')
    .replace(new RegExp(`^(\\| \\d+ \\|.*\\| )After ${number} \\|$`, 'gm'), '$1Open |')
    .trimEnd() + '\n';
}

/** Puts it at the top of the list */
export function addDone(done, number, pull, name) {
  if (!/^- \d+ /m.test(done)) throw new Error(`${DONE} has no list`);
  return done.replace(/^- \d+ /m, first => `- ${number} ${name} ([#${pull}](https://github.com/adrien59cadri/living-patch/pull/${pull}))\n${first}`);
}

export async function who(request, log = console.log) {
  const get = async path => {
    // A cloud session reaches GitHub only through `gh`. A laptop may not have it
    try {
      return JSON.parse(execFileSync('gh', ['api', `repos/${REPO}/${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
    } catch {}
    const token = process.env.GITHUB_TOKEN;
    const res = await fetch(`https://api.github.com/repos/${REPO}/${path}`, { headers: { 'User-Agent': 'living-patch', ...(token && { Authorization: `Bearer ${token}` }) } });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    return res.json();
  };
  request ??= get;
  for (const pull of await request('pulls?state=open&per_page=100')) {
    const comments = [];
    for (let page = 1; ; page++) {
      const batch = await request(`issues/${pull.number}/comments?per_page=100&page=${page}`);
      comments.push(...batch);
      if (batch.length < 100) break;
    }
    const review = reviewOf(comments);
    const state = review ? `${review.by}: ${review.verdict}${review.commit ? ` ${review.commit}` : ''}` : 'no reviewer';
    log(`#${pull.number} ${pull.draft ? 'working' : 'ready'} | ${workerOf(pull.body) ?? 'worker not said'} | ${state} | ${pull.title}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, number, pull, name] = process.argv.slice(2);
  const text = readFileSync(FILE, 'utf8');
  const done = readFileSync(DONE, 'utf8');
  if (command === 'next') console.log(nextNumber(text, done));
  else if (command === 'who') await who();
  else if (command === 'done' && /^\d+$/.test(number) && /^\d+$/.test(pull) && name) {
    const [left, list] = [finish(text, number), addDone(done, number, pull, name)];
    writeFileSync(FILE, left);
    writeFileSync(DONE, list);
    console.log(`Task ${number} is done. Other pages may link to its section: run npm run check:docs`);
  } else {
    console.error('Use: npm run task -- next, npm run task -- who, or npm run task -- done <number> <pull request> "<short name>"');
    process.exitCode = 1;
  }
}
