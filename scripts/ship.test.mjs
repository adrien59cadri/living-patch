import assert from 'node:assert/strict';
import test from 'node:test';
import { pullRequestComments, verdictOf } from './ship.mjs';

test('fetches all pages of pull request comments', () => {
  let args;
  const pages = [[{ id: 1 }], [{ id: 2 }]];
  assert.deepEqual(pullRequestComments(42, (...requestArgs) => {
    args = requestArgs;
    return pages;
  }), [{ id: 1 }, { id: 2 }]);
  assert.deepEqual(args, ['--paginate', '--slurp', 'repos/adrien59cadri/living-patch/issues/42/comments?per_page=100']);
});

test('merges only when every check is there and has passed', () => {
  const passed = Array.from({ length: 6 }, (_, i) => ({ name: `c${i}`, status: 'completed', conclusion: 'success' }));
  assert.equal(verdictOf(passed), 'passed');
  assert.equal(verdictOf(passed.slice(1)), 'waiting');
  assert.equal(verdictOf([...passed, { name: 'late', status: 'in_progress', conclusion: null }]), 'waiting');
  assert.equal(verdictOf([...passed.slice(1), { name: 'unit', status: 'completed', conclusion: 'cancelled' }]), 'Failed: unit');
});
