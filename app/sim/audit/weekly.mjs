// Run from repository root. The job keeps one compact artifact per run.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const [input, output, previous] = process.argv.slice(2);
const { rules, samples, runs } = read(input);
const metrics = ['score', 'species', 'losses'];
const groups = Object.groupBy(runs.filter(r => r.policy === 'care'), r => [r.place, r.mode, r.level].join('/'));
const rows = {};
for (const [key, group] of Object.entries(groups)) {
  rows[key] = { n: group.length };
  for (const m of metrics) rows[key][m] = +(group.reduce((sum, r) => sum + r[m], 0) / group.length).toFixed(2);
}
const current = {
  commit: git('rev-parse', 'HEAD'), rules, samples,
  // The rules are spread over many files there, so a change to any of them counts
  game: createHash('sha256').update(git('hash-object', ...readdirSync('app/src/lib').filter(f => f.endsWith('.ts')).map(f => 'app/src/lib/' + f))).digest('hex'),
  data: createHash('sha256').update(git('ls-tree', 'HEAD', '--', 'pack-tools/taxa.json', 'pack-tools/interactions.json', 'pack-tools/packs/0-base.json', 'pack-tools/packs/1-france.json')).digest('hex'),
  seconds: Number(process.env.AUDIT_SECONDS) || undefined,
  rows,
};
writeFileSync(output, JSON.stringify(current, null, 2) + '\n');
console.log('## Simulation at', current.commit, '· rules', rules, '·', samples, 'seeds · care, both paces pooled');
if (!previous) {
  console.log('First run without an earlier summary.');
} else {
  const prior = read(previous);
  const changes = [];
  if (prior.rules !== rules || prior.game !== current.game) changes.push('game code or rules version ' + prior.rules + ' → ' + rules);
  if (prior.data !== current.data) changes.push('data');
  console.log('Compared with', prior.commit, '· changed inputs —', changes.join(' and ') || 'neither game code, rules version nor data');
  if (prior.samples !== samples) console.log('Sample size changed from', prior.samples);
  console.log('\nChanges over 25%. Loss counts vary widely across seed sets. Treat runner time as approximate.');
  const lines = [];
  if (current.seconds && prior.seconds && Math.abs(current.seconds - prior.seconds) > prior.seconds * 0.25) {
    lines.push('Runner time (seconds) ' + prior.seconds + ' → ' + current.seconds);
  }
  for (const key of new Set([...Object.keys(prior.rows), ...Object.keys(rows)])) {
    const a = prior.rows[key], b = rows[key];
    if (!a || !b) {
      lines.push(key + (a ? ' removed' : ' added'));
      continue;
    }
    for (const m of metrics) {
      if (Math.abs(b[m] - a[m]) > a[m] * 0.25) lines.push(key + ' ' + m + ' ' + a[m] + ' → ' + b[m]);
    }
  }
  console.log(lines.length ? '\n- ' + lines.join('\n- ') : '\nNo changes above 25%.');
}
