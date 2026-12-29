import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { checkLinks, checkTasks } from './check-docs.mjs';

test('reports a missing file and heading while accepting repeated accented headings', t => {
  const dir = mkdtempSync(join(tmpdir(), 'links-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'guide.md');
  writeFileSync(join(dir, 'map.md'), '# É.lorn!\n## É.lorn!');
  writeFileSync(file, [
    '[first](map.md#élorn) [second](map.md#%C3%A9lorn-1)',
    '[third](map.md#élorn-2)', '[lost](gone.md)',
    '[web](https://example.org) `[sample](ignore.md)`',
    '~~~', '[example](ignore.md)', '~~~',
  ].join('\n'));
  assert.deepEqual(checkLinks([file]).map(s => s.slice(s.indexOf('guide.md'))), [
    'guide.md:2: Missing heading map.md#élorn-2',
    'guide.md:3: Missing file gone.md',
  ]);
});

test('queue numbers are unique across open and completed tasks and rows need sections', () => {
  const done = ['- 1 First ([#50](url))', '- 5 Fifth ([#55](url))'];
  assert.deepEqual(checkTasks([...done, '| 2 | example |', '## 2. Example']), []);
  assert.deepEqual(checkTasks([...done, '| 5 | reused |', '| 3 | third |', '## 5. Again', '## 5. Duplicate']),
    ['Duplicate task 5', 'Duplicate task 5', 'Missing section for task 3']);
  assert.deepEqual(checkTasks(['| 4 | A |', '| 4 | B |', '## 4. Both']), ['Duplicate task 4']);
});
