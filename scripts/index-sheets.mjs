// Writes docs/sheets/README.md, one line for each place that has a verdict. Run `npm run sheets` after sheets change.
import { readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { headings, linesOf } from './check-docs.mjs';

const SHEETS = 'docs/sheets';

/** The table of one page: each place links to its section and shows its verdict without marks or source numbers. */
export function indexOf(file, lines) {
  const title = lines.find(line => line.startsWith('# ')).slice(2);
  const anchors = [...headings(lines)];
  const rows = [];
  let place;
  let n = -1;
  for (const line of lines) {
    if (/^ {0,3}#{1,6}\s/.test(line)) n++;
    const name = /^## (.+)/.exec(line)?.[1];
    if (name) place = { name, anchor: anchors[n] };
    const verdict = /^- \*\*Verdict:?\*\*:?\s*(.+)/.exec(line)?.[1];
    if (verdict && place) rows.push(`| [${place.name}](${file}#${place.anchor}) | ${verdict.replaceAll('**', '').replace(/ ?\[K\d[^\]]*\]/g, '')} |`);
  }
  return [`## ${title}`, '', '| Place | Verdict |', '|---|---|', ...rows, ''];
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = readdirSync(SHEETS).filter(file => file.endsWith('.md') && file !== 'README.md');
  const page = [
    '# All places we researched', '',
    'One line for each place. The link opens its full sheet. This page is written by `npm run sheets`: edit the sheets, not this page. What the studies say by topic is in the [knowledge base](../knowledge/README.md), and the maps are in [maps](../maps.md).', '',
    ...files.flatMap(file => indexOf(file, linesOf(`${SHEETS}/${file}`))),
  ];
  writeFileSync(`${SHEETS}/README.md`, page.join('\n'));
  console.log(`Wrote ${SHEETS}/README.md from ${files.length} pages`);
}
