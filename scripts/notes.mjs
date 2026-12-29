// Wait for the reviewer's notes in the comments of our pull requests, so that nobody has to copy them by hand.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const REPO = 'adrien59cadri/living-patch';
/** Notes begin with "**For the laptop**". Any other name counts too, as in older notes, but not what goes the other way */
const MARK = /^\*\*For (?!the (?:player|reviewer)\b)[^*\n]+\*\*/;
const EVERY_MINUTES = 3;
const DAY = 24 * 60 * 60 * 1000;

/** Anyone can comment on a public repository, so only marked comments by its owner count. */
export function notesIn(comments, since) {
  return comments
    .filter(c => c.user?.login === REPO.split('/')[0] && MARK.test(c.body) && c.created_at > since)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map(c => ({ at: c.created_at, url: c.html_url, text: c.body }));
}

/** The time of the newest note read so far. Its file had another name before, and must not be forgotten */
function lastSeen(file) {
  if (existsSync(file)) return readFileSync(file, 'utf8').trim();
  const older = readdirSync(dirname(file)).find(name => name.endsWith('notes-seen'));
  if (older) return readFileSync(join(dirname(file), older), 'utf8').trim();
  return new Date(Date.now() - DAY).toISOString().replace(/\.\d+/, '');
}

async function fetchNotes(since) {
  const comments = [];
  for (let page = 1; ; page++) {
    const url = `https://api.github.com/repos/${REPO}/issues/comments?since=${since}&per_page=100&page=${page}`;
    const token = process.env.GITHUB_TOKEN;
    const res = await fetch(url, { headers: { 'User-Agent': 'living-patch', ...(token && { Authorization: `Bearer ${token}` }) } });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const found = await res.json();
    comments.push(...found);
    if (found.length < 100) return notesIn(comments, since);
  }
}

async function main() {
  const { values } = parseArgs({ options: { wait: { type: 'string', default: '0' } } });
  const minutes = Number(values.wait);
  if (!(minutes >= 0)) throw new Error('--wait needs a number of minutes');
  const seenFile = execFileSync('git', ['rev-parse', '--git-path', 'laptop-notes-seen'], { encoding: 'utf8' }).trim();
  const since = lastSeen(seenFile);
  const end = Date.now() + minutes * 60_000;
  for (;;) {
    let problem;
    const notes = await fetchNotes(since).catch(error => { problem = error; return []; });
    if (notes.length > 0) {
      for (const { at, url, text } of notes) console.log(`--- ${at} ${url}\n${text}\n`);
      writeFileSync(seenFile, notes.at(-1).at);
      return 0;
    }
    if (Date.now() + EVERY_MINUTES * 60_000 > end) {
      console.log(problem ? `Could not ask GitHub: ${problem.message}` : 'No new notes');
      return problem ? 1 : 0;
    }
    await new Promise(resolve => setTimeout(resolve, EVERY_MINUTES * 60_000));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main().catch(error => { console.error(error.message); return 1; });
}
