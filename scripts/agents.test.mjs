import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewOf, reviewProblem, workerOf } from './agents.mjs';

const owner = { login: 'adrien59cadri', type: 'User' };
const say = (body, created_at, user = owner) => ({ body, created_at, user });
const pull = { body: '**Worker:** Laptop\nMore', head: { sha: 'abcdef1234' } };
const code = ['app/src/a.ts'];
const passed = say('**Review by Copilot Cloud:** passed abcdef1', '2', { login: 'Copilot', type: 'Bot' });

test('reads the worker and the newest review', () => {
  assert.equal(workerOf(pull.body), 'Laptop');
  assert.equal(reviewOf([passed, say('**Review by Claude Cloud:** taken', '1')]).by, 'Copilot Cloud');
});

test('merges only what another agent passed at this commit', () => {
  assert.equal(reviewProblem(pull, [passed], code), undefined);
  assert.match(reviewProblem(pull, [], code), /No passed review/);
  assert.match(reviewProblem(pull, [say('**Review by Laptop:** passed abcdef1', '3')], code), /its own/);
  assert.match(reviewProblem(pull, [say('**Review by Claude Cloud:** passed 1234567', '3')], code), /moved on/);
  assert.match(reviewProblem(pull, [{ ...passed, user: { login: 'someone', type: 'User' } }], code), /No passed review/);
  assert.equal(reviewProblem({ body: '', head: pull.head }, [], ['docs/tasks.md']), undefined);
});
