// Read audit:simulation JSON on stdin. Keep the raw runs available for individual replays.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { runs } = JSON.parse(readFileSync(0, 'utf8'));
const daily = runs.filter(r => r.mode === 'day');
const lasting = runs.filter(r => r.mode !== 'day');
const usual = lasting.filter(r => r.level === 'usual');
const care = lasting.filter(r => r.policy === 'care');
const sum = (rows, f) => rows.reduce((n, r) => n + Number(f(r)), 0);
function report(rows, key) {
  const table = {};
  for (const [group, data] of Object.entries(Object.groupBy(rows, key))) {
    const mean = f => +(sum(data, f) / data.length).toFixed(1);
    table[group] = { n: data.length, score: mean(r => r.score), species: mean(r => r.species),
      loss: mean(r => r.losses), cascade: mean(r => r.cascaded), effort: mean(r => r.effort),
      ...(rows === daily ? { stars: mean(r => r.stars), wished: sum(data, r => r.wished) } :
        { chapter4: sum(data, r => r.completed.length >= 3), idle: mean(r => r.idle),
          noCard: mean(r => r.noCard), pre4: mean(r => r.noCardBeforeQuiet), effort45: mean(r => r.at45) }) };
  }
  console.table(table);
}
report(daily, r => r.policy);
report(usual, r => r.policy);
report(care, r => r.place);
report(care, r => [r.mode, r.slow, r.level].join('/'));
for (const rows of [daily, usual]) {
  const key = r => [r.place, r.mode, r.seed].join('/');
  const reference = new Map(rows.filter(r => r.policy === 'care').map(r => [key(r), r]));
  for (const [policy, group] of Object.entries(Object.groupBy(rows, r => r.policy))) {
    if (policy === 'care') continue;
    assert.equal(group.length, reference.size);
    const gaps = group.map(r => reference.get(key(r)).score - r.score);
    console.log(rows === daily ? 'daily' : 'usual', 'care vs', policy, 'higher/equal/lower',
      ...[1, 0, -1].map(sign => gaps.filter(n => Math.sign(n) === sign).length));
  }
}
console.log({ misses: sum(runs, r => r.misses), alarms: sum(runs, r => r.falseAlarms),
  missedRuns: runs.filter(r => r.misses).length, losses: sum(runs, r => r.losses),
  maxLoss: Math.max(...runs.map(r => r.biggestLoss)) });
