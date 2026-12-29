import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { savedFor } from './picture.mjs';

test('skips the first game, and opens the place asked for', () => {
  assert.deepEqual(Object.keys(savedFor()), ['living-patch-game-guide']);
  assert.deepEqual(savedFor('elorn')['living-patch-game-place'], { id: 'elorn' });
});

test('says what is missing', () => {
  assert.throws(() => execFileSync(process.execPath, ['scripts/picture.mjs', 'play'], { stdio: 'pipe' }), /Say which page/);
});
