import assert from 'node:assert/strict';
import test from 'node:test';
import { addDone, finish, nextNumber, who } from './task.mjs';

const done = '# Done\n\n- 12 Pond ([#1](x))\n- 3 Meadow ([#2](x))\n';
const page = `| 7 | [Reef](#7-reef) | Open |
| 8 | [Bay](#8-bay) | After 7 |
| 9 | [Sea](#9-sea) | After 7 and 8 |

## 7. Reef

Text with $& in it.

## 8. Bay

Text.
`;

test('moves a task to the list of done ones and opens what waited for it alone', () => {
  const after = finish(page, 7);
  assert.ok(!after.includes('| 7 |') && !after.includes('## 7.') && after.includes('## 8. Bay\n\nText.'));
  assert.equal(addDone(done, 7, 40, 'Reef $&'), '# Done\n\n- 7 Reef $& ([#40](https://github.com/adrien59cadri/living-patch/pull/40))\n- 12 Pond ([#1](x))\n- 3 Meadow ([#2](x))\n');
  assert.ok(after.includes('| 8 | [Bay](#8-bay) | Open |') && after.includes('| After 7 and 8 |'));
  assert.ok(finish(page, 8).endsWith('it.\n'));
  assert.throws(() => finish(page, 9), /needs a row and a section/);
});

test('counts finished tasks for the next number', () => assert.equal(nextNumber(page, done), 13));

test('who reports the newest review across comment pages', async () => {
  const paths = [];
  const output = [];
  const owner = { login: 'adrien59cadri', type: 'User' };
  const first = { user: owner, body: '**Review by Laptop:** passed abcdef1', created_at: '1' };
  const latest = { user: owner, body: '**Review by Laptop:** changes', created_at: '2' };
  const request = async path => {
    paths.push(path);
    if (path === 'pulls?state=open&per_page=100') return [{ number: 42, draft: false, body: '**Worker:** Copilot Cloud', title: 'Example' }];
    if (path === 'issues/42/comments?per_page=100&page=1') return [first, ...Array.from({ length: 99 }, () => ({ body: '' }))];
    if (path === 'issues/42/comments?per_page=100&page=2') return [latest];
    throw new Error(`Unexpected request: ${path}`);
  };
  await who(request, line => output.push(line));
  assert.deepEqual(paths, ['pulls?state=open&per_page=100', 'issues/42/comments?per_page=100&page=1', 'issues/42/comments?per_page=100&page=2']);
  assert.deepEqual(output, ['#42 ready | Copilot Cloud | Laptop: changes | Example']);
});
