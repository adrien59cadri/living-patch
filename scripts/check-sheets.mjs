// What a computer can see in the place sheets. Whether a source supports a claim is for the sheet-review skill.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { headings, linesOf } from './check-docs.mjs';

const SHEETS = 'docs/sheets';
/** Words that the bold labels of a sheet cover together, in any order. See "Place sheet" in docs/maps.md */
const TOPICS = ['where', 'land', 'change', 'choice', 'links', 'life', 'rule', 'verdict'];

/** Sections with a "Where" or a "Verdict" are places. The others hold lists and notes. */
export function checkSheet(lines, sources) {
  const errors = [];
  const places = [];
  for (const line of lines) {
    const name = /^## (.+)/.exec(line)?.[1];
    if (name) places.push({ name, labels: '', text: '' });
    const place = places.at(-1);
    if (!place) continue;
    place.labels += ' ' + (/^- \*\*([^*:]+):?\*\*/.exec(line)?.[1].toLowerCase() ?? '');
    place.text += line + '\n';
  }
  for (const { name, labels, text } of places.filter(p => /where|verdict/.test(p.labels))) {
    const missing = TOPICS.filter(topic => !labels.includes(topic));
    if (missing.length) errors.push(`${name}: no ${missing.join(', ')}`);
    if (!/\bK\d+\b|\]\(https?:/.test(text)) errors.push(`${name}: no source`);
  }
  for (const id of new Set(lines.join('\n').match(/\bK\d+\b/g))) {
    if (!sources.has(id)) errors.push(`${id} is not in the list of sources`);
  }
  return errors;
}

/** Places whose sheet is done link to a heading that exists. */
export function checkResearch(places, read) {
  return places.flatMap(({ name, research }) => {
    const [, file, anchor] = /\/blob\/main\/(docs\/sheets\/[^#]+)(?:#(.+))?$/.exec(research?.sheet ?? '') ?? [];
    if (!file) return research?.sheet ? [`${name}: its sheet is not in ${SHEETS}`] : [];
    const lines = read(file);
    if (!lines) return [`${name}: ${file} is missing`];
    return anchor && headings(lines).has(decodeURIComponent(anchor)) ? [] : [`${name}: no heading #${anchor ?? ''} in ${file}`];
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sources = new Set(readFileSync('docs/knowledge/sources.md', 'utf8').match(/^\| K\d+(?= \|)/gm).map(row => row.slice(2)));
  const files = readdirSync(SHEETS).filter(file => file.endsWith('.md')).map(file => `${SHEETS}/${file}`);
  const packs = readdirSync('pack-tools/packs').filter(file => file.endsWith('.json')).map(file => JSON.parse(readFileSync(`pack-tools/packs/${file}`, 'utf8')));
  const places = packs.flatMap(pack => [...(pack.decks ?? []), ...(pack.planned ?? [])]).map(p => ({ ...p, name: p.name.en ?? p.name }));
  const errors = [
    ...files.flatMap(file => checkSheet(linesOf(file), sources).map(error => `${file}: ${error}`)),
    ...checkResearch(places, file => existsSync(file) && linesOf(file)),
  ];
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
  console.log(`Checked ${files.length} pages of place sheets`);
}
