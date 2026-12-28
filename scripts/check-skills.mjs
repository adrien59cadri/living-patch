// Repository skills use a name and a single-line description, with no generated metadata.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { checkLinks } from './check-docs.mjs';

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
  for (const error of checkLinks([resolve(dir, 'SKILL.md')])) problem(error);
}
console.log('Checked ' + folders.length + ' shared skills');
