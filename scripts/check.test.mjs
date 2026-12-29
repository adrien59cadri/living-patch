import assert from 'node:assert/strict';
import test from 'node:test';
import { checksFor } from './check.mjs';

test('leaves out the app only when nothing but documents changed', () => {
  const all = checksFor(undefined);
  assert.ok(all.flat().includes('test') && all.flat().includes('build'));
  assert.deepEqual(checksFor(['docs/maps.md', 'CLAUDE.md', '.claude/skills/sheet-review/SKILL.md']), [['check:instructions', 'check:docs']]);
  for (const file of ['app/src/App.tsx', 'pack-tools/packs/0-base.json', 'scripts/check.mjs', 'package.json', 'app/README.md']) {
    assert.deepEqual(checksFor(['docs/maps.md', file]), all, file);
  }
});
