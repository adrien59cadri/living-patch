import assert from 'node:assert/strict';
import test from 'node:test';
import { verdictOf } from './ship.mjs';

test('merges only when every check is there and has passed', () => {
  const passed = Array.from({ length: 6 }, (_, i) => ({ name: `c${i}`, status: 'completed', conclusion: 'success' }));
  assert.equal(verdictOf(passed), 'passed');
  assert.equal(verdictOf(passed.slice(1)), 'waiting');
  assert.equal(verdictOf([...passed, { name: 'late', status: 'in_progress', conclusion: null }]), 'waiting');
  assert.equal(verdictOf([...passed.slice(1), { name: 'unit', status: 'completed', conclusion: 'cancelled' }]), 'Failed: unit');
});
