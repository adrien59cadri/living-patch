import { expect, it } from 'vitest';
import { saveLong } from '../lib/gameStorage';
import { archiveWorld } from './archiveWorld';

it('reads retained and saved archive inputs without changing the saved games', () => {
  const key = 'living-patch-game-world-v1';
  localStorage.setItem(key, JSON.stringify({
    opened: ['old-stream'], ladders: ['old-ladder'], corridors: ['meadow|pennypack'],
    played: ['old-place'], 'learned:northeast_pa': ['fish'],
  }));
  const game = { rules: 24, seed: 'long-old', moves: [
    { type: 'open' as const, id: 'new-stream' },
    { type: 'ladder' as const, id: 'new-ladder' },
    { type: 'corridor' as const, id: 'wood' },
  ] };
  saveLong('pennypack/wild', game);
  const saved = localStorage.getItem('living-patch-game-long-v1');
  const savedWorld = localStorage.getItem(key);
  const read = () => archiveWorld('pennypack', [{ id: 'meadow' }, { id: 'wood' }, { id: 'other' }], 'northeast_pa');
  expect(read()).toEqual({
    opened: ['old-stream', 'new-stream'], ladders: ['old-ladder', 'new-ladder'],
    joined: ['meadow', 'wood'], played: ['old-place', 'pennypack'], learned: ['fish'],
  });
  expect(localStorage.getItem('living-patch-game-long-v1')).toBe(saved);
  expect(localStorage.getItem(key)).toBe(savedWorld);
  expect(archiveWorld('pennypack', []).learned).toEqual([]);
  saveLong('pennypack/wild', { ...game, moves: [] });
  expect(read().joined).toEqual(['meadow']);
});
