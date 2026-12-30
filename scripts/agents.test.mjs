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
  assert.match(reviewProblem(pull, [say('**Review by Laptop:** passed abcdef1', '3')], code), /cannot review Laptop/);
  assert.match(reviewProblem(pull, [say('**Review by Claude Cloud:** passed abcdef1', '3')], code), /cannot review Laptop/);
  assert.match(reviewProblem(pull, [say('**Review by Copilot Cloud:** passed 1234567', '3')], code), /moved on/);
  assert.match(reviewProblem(pull, [{ ...passed, user: { login: 'someone', type: 'User' } }], code), /No passed review/);
  assert.match(reviewProblem({ ...pull, body: '**Worker:** Copilot Cloud' }, [passed], code), /cannot review Copilot Cloud/);
});

test('either Copilot may review Claude Cloud work', () => {
  const claudeWork = { ...pull, body: '**Worker:** Claude Cloud' };
  assert.equal(reviewProblem(claudeWork, [passed], code), undefined);
  assert.equal(reviewProblem(claudeWork, [say('**Review by Laptop:** passed abcdef1', '3')], code), undefined);
  assert.match(reviewProblem(claudeWork, [say('**Review by Claude Cloud:** passed abcdef1', '3')], code), /cannot review Claude Cloud/);
});

test('docs-only pull requests do not need review', () => {
  assert.equal(reviewProblem({ body: '', head: pull.head }, [], ['docs/tasks.md']), undefined);
});
