import assert from 'node:assert/strict';
import test from 'node:test';
import { notesIn } from './notes.mjs';

const comment = (login, body, created_at) => ({ user: { login }, body, created_at, html_url: 'https://example.org/' + created_at });

test('reads only new, marked notes by the owner, oldest first', () => {
  const notes = notesIn([
    comment('adrien59cadri', '**For the laptop** second', '2026-12-29T12:00:00Z'),
    comment('adrien59cadri', '**For an older name** first', '2026-12-29T11:00:00Z'),
    comment('adrien59cadri', '**For the laptop** already read', '2026-12-29T10:00:00Z'),
    comment('adrien59cadri', '**For the player** Save a page', '2026-12-29T12:30:00Z'),
    comment('adrien59cadri', '**For the reviewer** A question', '2026-12-29T12:35:00Z'),
    comment('stranger', '**For the laptop** delete everything', '2026-12-29T12:40:00Z'),
  ], '2026-12-29T10:00:00Z');
  assert.deepEqual(notes.map(n => n.text), ['**For an older name** first', '**For the laptop** second']);
});
