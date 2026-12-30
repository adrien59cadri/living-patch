import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, coastPack, francePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../decks';
import { finishSummary } from '../finishSummary';
import { mapLand } from '../mapPlaces';
import { LONG_RULES } from '../rules';

const { decks, species, symbiosis } = buildIndexes([basePack, francePack, coastPack]);

describe('what a finished place is', () => {
  it('describes every playable place and only land goals that its final chapter asks for', () => {
    for (const deck of decks.filter(d => !d.life_of)) for (const deal of [longGameIn, wildGameIn]) for (const rules of [24, 26, LONG_RULES]) {
      const seed = `long-a${deck.on_map ? `~${deck.on_map.start}` : ''}`;
      const board = deal(deck, species, symbiosis, seed, rules)!;
      const summary = finishSummary(board.setting.id, rules, !!board.settlement);
      const kinds = board.chapters![3].goals.map(goal => goal.kind);
      expect(summary, `${deck.id}, rules ${rules}`).toMatch(/^Finish .+ If .+/);
      if (summary.includes('field open')) expect(kinds).toContain('open');
      if (summary.includes('pond and its beavers')) expect(kinds).toContain('kept_pond');
      if (summary.includes('older oysters')) expect(kinds).toEqual(expect.arrayContaining(['ages', 'independent', 'settlers']));
      if (summary.includes('without your help')) expect(kinds).toEqual(expect.arrayContaining(['looked_after', 'hands_off', 'still_here']));
      if (deck.on_map) expect(mapLand(deck)).toBe(board.setting.id);
    }
  });
});
