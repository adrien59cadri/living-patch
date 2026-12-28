import { readFileSync } from 'node:fs';

const files = ['CLAUDE.md', 'pack-tools/.instructions.md'];
let words = 0;
let lines = 0;
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  words += text.match(/\S+/g)?.length ?? 0;
  lines += text.match(/[^\n]*\n|[^\n]+$/g)?.length ?? 0;
}
console.log(`Shared instructions: ${words}/500 words, ${lines}/60 lines`);
if (words > 500 || lines > 60) {
  console.error('Shorten the rules or move details to a linked reference.');
  process.exitCode = 1;
}
