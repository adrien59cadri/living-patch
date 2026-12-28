// Repository skills use a name and a single-line description, with no generated metadata.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = '.claude/skills';
const folders = readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory());
const words = s => s.match(/\S+/g)?.length ?? 0;
for (const { name } of folders) {
  const dir = resolve(root, name);
  const source = readFileSync(resolve(dir, 'SKILL.md'), 'utf8').replaceAll('\r\n', '\n');
  const problem = message => {
    console.error(name + ': ' + message);
    process.exitCode = 1;
  };
  const meta = /^---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n/.exec(source);
  if (!meta || meta[1] !== name || !words(meta[2]) || words(meta[2]) > 35) problem('Check folder name and description (1–35 words)');
  if (words(source) > 400 || source.trimEnd().split('\n').length > 60) problem('Exceeds 400 words or 60 lines');
  for (const [, link] of source.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^https?:/.test(link)) continue;
    const [path, anchor] = link.split('#');
    const file = resolve(dir, path || 'SKILL.md');
    if (!existsSync(file)) problem('Missing ' + link);
    else if (anchor) {
      const headings = readFileSync(file, 'utf8').matchAll(/^#+ (.+)$/gm);
      const slugs = Array.from(headings, h => h[1].toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-'));
      if (!slugs.includes(anchor)) problem('Missing heading ' + link);
    }
  }
}
console.log('Checked ' + folders.length + ' shared skills');
