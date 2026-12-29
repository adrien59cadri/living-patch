// Play a copied game again and say what differs: npm run replay -- "<code or log>", a file, or text piped in.
import { existsSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { report } from '../app/sim/replay.ts';
import { buildIndexes } from '../app/src/data/index.ts';
import { basePack, coastPack, francePack } from '../app/src/test/realData.ts';

const { positionals, values: { all } } = parseArgs({ options: { all: { type: 'boolean' } }, allowPositionals: true });
const words = positionals.join(' ');
if (!words && process.stdin.isTTY) {
  console.error('Give a code, a log or a file: npm run replay -- "Short code: …" [--all]');
  process.exit(2);
}
const input = !words ? readFileSync(0, 'utf8') : existsSync(words) ? readFileSync(words, 'utf8') : words;
const { ok, text } = report(input, buildIndexes([basePack, francePack, coastPack]), all);
console.log(text);
process.exitCode = ok ? 0 : 1;
