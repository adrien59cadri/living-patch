import assert from 'node:assert/strict';
import test from 'node:test';
import { jobsFor } from './parity.mjs';

test('compares every place in both modes, and the daily patches', () => {
  assert.equal(jobsFor(['a', 'b']).length, 5);
  assert.deepEqual(jobsFor(['a', 'b'], 'daily'), [['daily']]);
  assert.deepEqual(jobsFor(['a', 'b'], 'b', true), [['b', 'longGameIn', 'any'], ['b', 'wildGameIn', 'any']]);
  assert.throws(() => jobsFor(['a'], 'c'), /No place c/);
});
