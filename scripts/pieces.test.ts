import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { ACTIONS } from '../app/src/lib/actions';
import { renderPieces } from './pieces.mjs';

test('the inventory includes every source deck, planned place, action and deck species', () => {
  const page = renderPieces();
  const packs = readdirSync('pack-tools/packs').filter(f => f.endsWith('.json')).map(f =>
    JSON.parse(readFileSync(`pack-tools/packs/${f}`, 'utf8')));
  const text = (value: string | { en: string }) => typeof value === 'string' ? value : value.en;
  for (const pack of packs) {
    for (const deck of pack.decks ?? []) {
      const heading = `### ${text(deck.name)} (\`${deck.id}\`)`;
      assert.ok(page.includes(heading), `missing deck ${deck.id}`);
      const section = page.split(heading)[1].split('\n### ')[0];
      const species = deck.life_of ? pack.decks.find((other: { id: string }) => other.id === deck.life_of)?.species : deck.species;
      assert.ok(species, `missing source species for ${deck.id}`);
      for (const id of species) assert.ok(section.includes(`\`${id}\``), `${deck.id} missing ${id}`);
    }
    for (const place of pack.planned ?? []) assert.ok(page.includes(`### ${text(place.name)}\n`), `missing planned place ${text(place.name)}`);
  }
  for (const id of Object.keys(ACTIONS)) assert.ok(page.includes(`| \`${id}\` |`), `missing action ${id}`);
});
