import assert from 'node:assert/strict';
import test from 'node:test';
import { indexOf } from './index-sheets.mjs';

test('lists each place with its verdict and a link, and leaves out notes', () => {
  const lines = ['# Coast', '## Élorn reef', '- **Verdict:** **Built.** Results missing [K1, PDF p. 2].', '## Notes', 'Text.'];
  assert.deepEqual(indexOf('coast.md', lines), ['## Coast', '', '| Place | Verdict |', '|---|---|', '| [Élorn reef](coast.md#élorn-reef) | Built. Results missing. |', '']);
});
