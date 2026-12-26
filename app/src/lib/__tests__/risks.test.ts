import { describe, expect, it } from 'vitest';
import { canAdd, dailySeed, hungryNext, isOver, lostNext, play, startGame } from '../game';
import { PLACES, puzzleIn } from '../places';
import { forecast, risksOf } from '../risks';
import { buildIndexes } from '../../data';
import type { LoadedPack } from '../../data';
import taxaFile from '../../../../pack-tools/taxa.json';
import baseFile from '../../../../pack-tools/packs/0-base.json';

const { species, symbiosis } = buildIndexes([{ ...baseFile, taxa: taxaFile.taxa } as unknown as LoadedPack]);

describe('why a species could go', () => {
  it('is always explained before it happens, over whole careless games', () => {
    const seen = new Set<string>();
    for (let day = 1; day <= 12; day++) {
      const { board } = puzzleIn(PLACES[0], species, symbiosis, dailySeed(new Date(2027, 2, day)))!;
      let state = startGame(board);
      while (!isOver(state)) {
        for (;;) {
          const id = state.row.find(c => canAdd(board, state, c));
          if (!id) break;
          state = play(board, state, { type: 'add', id });
        }
        const going = lostNext(board, state);
        for (const id of state.patch) {
          const risks = risksOf(board, state, id);
          expect(risks.some(r => r.now), `${id} on day ${day}, turn ${state.turn}`).toBe(going.includes(id));
          for (const { why, save, icon } of risks) {
            expect(`${why} ${save ?? ''}`.trim()).not.toMatch(/undefined|null|NaN|\s\s/);
            seen.add(icon);
          }
        }
        // The warning above the cards names each of them once
        const told = forecast(board, state).goes.flatMap(c => [c.id, ...c.leaves.map(l => l.id)]);
        expect(told.sort()).toEqual([...going].sort());
        expect(forecast(board, state).hungry.map(h => h.id)).toEqual(hungryNext(board, state));
        const { patch } = play(board, state, { type: 'end' });
        for (const id of hungryNext(board, state)) expect(patch).toContain(id);
        state = play(board, state, { type: 'end' });
      }
      expect(risksOf(board, state, state.patch[0] ?? board.start[0])).toEqual([]);
    }
    for (const icon of ['🦌', '🥀', '🌿', '⚠️', '🍽️', '🔗', '🍂', '☀️']) expect([...seen]).toContain(icon);
  });
});
