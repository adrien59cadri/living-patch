import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, francePack } from '../../test/realData';
import { LESSONS } from '../lessons';
import { TOPICS, placesWith, topicsOf } from '../realLife';

const { decks, planned, speciesById } = buildIndexes([basePack, francePack]);

describe('the real world behind the game', () => {
  it('lists every topic once', () => {
    expect(TOPICS.flatMap(t => t.ids).sort()).toEqual(Object.keys(LESSONS).sort());
  });

  it('says something true about every place that can be played', () => {
    for (const deck of decks) expect(deck.real?.links.length, deck.id).toBeGreaterThan(0);
    // A planned place may still lack sources, but never a word on what it is about
    for (const p of planned) expect(p.about.length, p.name).toBeGreaterThan(0);
  });

  it('knows what a species is a part of', () => {
    expect(topicsOf(speciesById.get('mammal_white-tailed-deer')!, decks)[0]).toBe('deer');
    expect(topicsOf(speciesById.get('plant_japanese-knotweed')!, decks)).toContain('invasive');
    expect(placesWith(speciesById.get('mammal_muskrat')!, decks).map(d => d.id)).toContain('tinicum');
  });
});
