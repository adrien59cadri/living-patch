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

test('reads a review after a quoted request', () => {
  const reply = say('> Please review this change.\n> **Review by Laptop:** changes\n\n**Review by Copilot Cloud:** passed abcdef1', '3');
  assert.deepEqual(reviewOf([reply]), { by: 'Copilot Cloud', verdict: 'passed', commit: 'abcdef1' });
  assert.equal(reviewProblem(pull, [reply], code), undefined);
  assert.deepEqual(reviewOf([passed, say('Thanks!\n**Review by Copilot Cloud:** changes', '4')]),
    { by: 'Copilot Cloud', verdict: 'changes', commit: undefined });
});

test('ignores lazy blockquote paragraph continuations', () => {
  const lazy = '> Please review this change.\n**Review by Copilot Cloud:** passed abcdef1';
  assert.equal(reviewOf([say(lazy, '3')]), undefined);
  assert.match(reviewProblem(pull, [say(lazy, '3')], code), /No passed review/);
  assert.equal(reviewOf([passed, say('> Previous review\n**Review by Laptop:** changes', '3')])?.verdict, 'passed');
  assert.equal(reviewOf([say('> - Please review\n**Review by Copilot Cloud:** passed abcdef1', '3')]), undefined);
  assert.equal(reviewOf([say('> Please review\n2. Another request\n**Review by Copilot Cloud:** passed abcdef1', '3')]), undefined);
  assert.equal(reviewOf([say('> > Please review\n**Review by Copilot Cloud:** passed abcdef1', '3')]), undefined);
  assert.equal(reviewOf([say(`${lazy}\n\n**Review by Copilot Cloud:** taken`, '3')])?.verdict, 'taken');
  assert.equal(reviewOf([say('> Please review\n# Response\n**Review by Copilot Cloud:** taken', '3')])?.verdict, 'taken');
});

test('ignores quoted and Markdown code verdicts', () => {
  const examples = [
    '> **Review by Copilot Cloud:** passed abcdef1',
    '> ```\n**Review by Copilot Cloud:** changes',
    '```md\n**Review by Copilot Cloud:** passed abcdef1\n```',
    '~~~~\n**Review by Copilot Cloud:** passed abcdef1\n~~~\n**Review by Laptop:** changes\n~~~~',
    '    **Review by Copilot Cloud:** passed abcdef1',
    'Example: `code\n**Review by Copilot Cloud:** passed abcdef1\nmore code`',
    '`example`**Review by Copilot Cloud:** passed abcdef1',
  ];
  for (const body of examples) {
    if (body.startsWith('> ```')) {
      assert.equal(reviewOf([say(body, '3')])?.verdict, 'changes');
    } else {
      assert.equal(reviewOf([say(body, '3')]), undefined, body);
      assert.equal(reviewOf([passed, say(body, '3')])?.verdict, 'passed', body);
    }
  }
  assert.equal(reviewOf([say('```md\n**Review by Laptop:** changes\n```\n**Review by Copilot Cloud:** taken', '3')])?.verdict, 'taken');
  assert.equal(reviewOf([say('> ```\n> example\n> ```\n**Review by Copilot Cloud:** taken', '3')])?.verdict, 'taken');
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
