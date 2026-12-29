import assert from 'node:assert/strict';
import test from 'node:test';
import { checkResearch, checkSheet } from './check-sheets.mjs';

test('asks a sheet for every field and for sources that are listed', () => {
  const whole = ['## Reef', '- **Where and work:** Here [K1].', '- **Land and choice:** x', '- **Changes and rule:** x', '- **Life and links:** x', '- **Verdict:** x', '## Notes', 'Only text.'];
  assert.deepEqual(checkSheet(whole, new Set(['K1'])), []);
  assert.deepEqual(checkSheet(['## Bay', '- **Where:** Here.', '- **Verdict:** Ready.'], new Set()), [
    'Bay: no land, change, choice, links, life, rule', 'Bay: no source',
  ]);
  assert.deepEqual(checkSheet(whole, new Set()), ['K1 is not in the list of sources']);
});

test('follows the link of a place to the heading of its sheet', () => {
  const place = anchor => ({ name: 'Reef', research: { sheet: `https://github.com/x/y/blob/main/docs/sheets/coast.md${anchor}` } });
  const read = file => (file === 'docs/sheets/coast.md' ? ['## Élorn reef'] : undefined);
  assert.deepEqual(checkResearch([place('#élorn-reef'), { name: 'Idea' }], read), []);
  assert.deepEqual(checkResearch([place('#gone'), place('')], read), ['Reef: no heading #gone in docs/sheets/coast.md', 'Reef: no heading # in docs/sheets/coast.md']);
});
