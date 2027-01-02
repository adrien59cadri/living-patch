import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { creditErrors, credits, silhouettes } from '../../lib/credits.js';
import { assessCommonsPhoto } from '../../lib/commons.js';
import { loadTaxa } from '../../lib/taxa-file.js';

it('rejects uncredited imports, incomplete credits and unapproved licenses', () => {
  const item = credits[0];
  expect(creditErrors(['unlisted'])).toEqual(['Missing dataset credit for unlisted']);
  expect(creditErrors([], [{ ...item, authors: '' }])).toHaveLength(1);
  expect(creditErrors([], [{ ...item, license: 'CC BY-NC' as typeof item.license }])).toHaveLength(1);
});

it('credits every PhyloPic image shipped with the game', () => {
  const file = new URL('../../../app/src/data/silhouettes.json', import.meta.url);
  const shapes: Record<string, { from?: string }> = JSON.parse(readFileSync(file, 'utf8')).shapes;
  const used = Object.values(shapes).flatMap(shape => shape.from ? [shape.from] : []);
  expect(new Set(used)).toEqual(new Set(Object.keys(silhouettes)));
  for (const id of used) expect(silhouettes[id].author.trim()).not.toBe('');
  expect(creditErrors(used.map(id => silhouettes[id].dataset))).toEqual([]);
});

it('keeps the catalog photo credits complete and licensed for display', () => {
  for (const { id, image } of loadTaxa().taxa) {
    if (!image) continue;
    expect(image.source_url, id).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    expect(assessCommonsPhoto({
      ...image, source_url: image.source_url!, license: image.license ?? null,
      license_url: image.license_url ?? null, attribution: image.attribution ?? null,
    }).status, id).toBe('ready');
  }
});
