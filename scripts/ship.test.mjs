import assert from 'node:assert/strict';
import test from 'node:test';
import { main, pullRequestComments, verdictOf } from './ship.mjs';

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

test('rechecks reviews after waiting for checks and refuses a newer changes review', async () => {
  const owner = { login: 'adrien59cadri', type: 'User' };
  const passed = { user: owner, body: '**Review by Laptop:** passed abcdef1', created_at: '1' };
  const changes = { user: owner, body: '**Review by Laptop:** changes', created_at: '2' };
  let commentRequests = 0;
  let checkRequests = 0;
  let merged = false;
  const request = (...args) => {
    if (args[0] === '--paginate') return ++commentRequests === 1 ? [[passed]] : [[passed], [changes]];
    if (args[0].endsWith('/pulls/42')) return { body: '**Worker:** Copilot Cloud', head: { sha: 'abcdef1234' }, draft: false, state: 'open' };
    if (args[0].includes('/files?')) return [{ filename: 'app/a.ts' }];
    if (args[0].includes('/check-runs?')) {
      return { check_runs: ++checkRequests === 1 ? [] : Array.from({ length: 6 }, () => ({ status: 'completed', conclusion: 'success' })) };
    }
    if (args[0] === '-X') { merged = true; return {}; }
    throw new Error(`Unexpected request: ${args}`);
  };
  await assert.rejects(main('42', { request, wait: async () => {} }), /No passed review yet/);
  assert.equal(checkRequests, 2);
  assert.equal(commentRequests, 2);
  assert.equal(merged, false);
});

test('merges the checked commit when the latest review still passes', async t => {
  t.mock.method(console, 'log', () => {});
  const calls = [];
  const passed = { user: { login: 'adrien59cadri', type: 'User' }, body: '**Review by Laptop:** passed abcdef1', created_at: '1' };
  const request = (...args) => {
    calls.push(args);
    if (args[0] === '--paginate') return [[passed]];
    if (args[0].endsWith('/pulls/42')) return { body: '**Worker:** Copilot Cloud', head: { sha: 'abcdef1234' }, draft: false, state: 'open' };
    if (args[0].includes('/files?')) return [{ filename: 'app/a.ts' }];
    if (args[0].includes('/check-runs?')) return { check_runs: Array.from({ length: 6 }, () => ({ status: 'completed', conclusion: 'success' })) };
    if (args[0] === '-X') return {};
    throw new Error(`Unexpected request: ${args}`);
  };
  await main('42', { request, run: () => 'main' });
  assert.equal(calls.filter(args => args[0] === '--paginate').length, 2);
  assert.equal(calls.at(-2)[0], '--paginate');
  assert.deepEqual(calls.at(-1), ['-X', 'PUT', 'repos/adrien59cadri/living-patch/pulls/42/merge', '-f', 'merge_method=merge', '-f', 'sha=abcdef1234']);
});
