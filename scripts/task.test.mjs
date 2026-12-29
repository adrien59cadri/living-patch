import assert from 'node:assert/strict';
import test from 'node:test';
import { finish, nextNumber } from './task.mjs';

const page = `| 7 | [Reef](#7-reef) | Open |
| 8 | [Bay](#8-bay) | After 7 |
| 9 | [Sea](#9-sea) | After 7 and 8 |

**Done:** 12 Pond ([#1](x)), 3 Meadow ([#2](x))

## 7. Reef

Text with $& in it.

## 8. Bay

Text.
`;

test('moves a task to the Done line and opens what waited for it alone', () => {
  const after = finish(page, 7, 40, 'Reef');
  assert.ok(!after.includes('| 7 |') && !after.includes('## 7.') && after.includes('## 8. Bay\n\nText.'));
  assert.ok(after.includes('**Done:** 7 Reef ([#40](https://github.com/adrien59cadri/living-patch/pull/40)), 12 Pond'));
  assert.ok(after.includes('| 8 | [Bay](#8-bay) | Open |') && after.includes('| After 7 and 8 |'));
  assert.ok(finish(page, 8, 41, 'Bay').endsWith('it.\n'));
  assert.throws(() => finish(page, 9, 42, 'Sea'), /needs a row and a section/);
});

test('counts finished tasks for the next number', () => assert.equal(nextNumber(page), 13));
