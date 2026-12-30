import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { ACTIONS } from '../app/src/lib/actions';
import { RIVER_MAPS } from '../app/src/lib/riverMaps';
import { inventory, renderPieces } from './pieces.mjs';

test('the inventory includes every source deck, planned place, action and deck species', () => {
  const page = renderPieces();
  const packs = readdirSync('pack-tools/packs').filter(f => f.endsWith('.json')).map(f =>
    JSON.parse(readFileSync(`pack-tools/packs/${f}`, 'utf8')));
  const paths: { between: string[]; by?: string[] }[] = packs.flatMap(pack => pack.paths ?? []);
  const list = (ids: string[]) => ids.length ? ids.map(id => `\`${id}\``).join(', ') : 'Not specified';
  const text = (value: string | { en: string }) => typeof value === 'string' ? value : value.en;
  for (const pack of packs) {
    for (const deck of pack.decks ?? []) {
      const heading = `### ${text(deck.name)} (\`${deck.id}\`)`;
      assert.ok(page.includes(heading), `missing deck ${deck.id}`);
      const section = page.split(heading)[1].split('\n### ')[0];
      const region = deck.map_region ?? deck.region;
      const maps = RIVER_MAPS.filter(map => map.region === region && map.places.includes(deck.id)).map(map => map.name);
      assert.ok(section.includes(`- Map: ${maps.join(', ') || 'Not specified'}; region: \`${region}\``), `${deck.id} map`);
      for (const land of deck.lands) {
        assert.ok(section.includes(`\`${land.land}\`${land.begins_as ? ` (begins as \`${land.begins_as}\`)` : ''}`), `${deck.id} land ${land.land}`);
      }
      const links = paths.filter(path => path.between.includes(deck.id)).map(path =>
        `${list(path.between.filter(id => id !== deck.id))} (${list(path.by ?? [])})`);
      assert.ok(section.includes(`- Links to other places: ${links.join('; ') || 'None specified'}.`), `${deck.id} paths`);
      const unlocks = (deck.waits_for ?? []).map((wait: { place: string; what: string }) => `\`${wait.place}\` (\`${wait.what}\`)`);
      assert.ok(section.includes(`- Unlock links: ${unlocks.join(', ') || 'None specified'}.`), `${deck.id} unlocks`);
      const species = deck.life_of ? pack.decks.find((other: { id: string }) => other.id === deck.life_of)?.species : deck.species;
      assert.ok(species, `missing source species for ${deck.id}`);
      for (const id of species) assert.ok(section.includes(`\`${id}\``), `${deck.id} missing ${id}`);
    }
    for (const place of pack.planned ?? []) assert.ok(page.includes(`### ${text(place.name)}\n`), `missing planned place ${text(place.name)}`);
  }
  for (const id of Object.keys(ACTIONS)) assert.ok(page.includes(`| \`${id}\` |`), `missing action ${id}`);
});

test('place inventory reports land, map, paths and unlock links', () => {
  const section = renderPieces().split('### Pennypack Creek valley (`pennypack`)')[1].split('\n### ')[0];
  assert.ok(section.includes('- Map: Pennypack Creek; region: `northeast_pa`'));
  assert.ok(section.includes('- Land: `woods` (begins as `shady_woods`), `meadow` (begins as `meadow`), `creek`'));
  assert.ok(section.includes('`beaver_pond` (`stream`, `air`, `birds`)'));
  assert.ok(section.includes('- Unlock links: `beaver_pond` (`chapter_2`), `upper_pennypack` (`chapter_2`)'));
});

test('campaign tools may omit absent tools and list reasons when supplied', () => {
  const data = inventory();
  const deck = data.decks.find((item: { id: string }) => item.id === 'pennypack');
  assert.ok(deck);
  const render = (tools: { available: string[]; absent?: { id: string; reason: string }[] }) =>
    renderPieces({ ...data, decks: [{ ...deck, campaign_tools: tools }] });
  assert.ok(render({ available: ['pull'] }).includes('Campaign tools listed: `pull`. Absent: none listed.'));
  assert.ok(render({ available: ['pull'], absent: [{ id: 'mow_part', reason: 'No meadow work' }] })
    .includes('Campaign tools listed: `pull`. Absent: `mow_part` (No meadow work).'));
});
