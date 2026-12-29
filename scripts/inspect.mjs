// Read source packs directly so that unbuilt edits are visible.
import { readFileSync, readdirSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { bundlePack } from '../pack-tools/lib/bundle.ts';
import { reachableTypes } from '../pack-tools/lib/vocabulary.ts';
import { buildIndexes } from '../app/src/data/index.ts';
import { speciesIn } from '../app/src/lib/decks.ts';
import { deckWeb } from '../app/src/lib/game.ts';

const read = file => JSON.parse(readFileSync('pack-tools/' + file, 'utf8'));
const { taxa } = read('taxa.json');
const { interactions } = read('interactions.json');
const packs = readdirSync('pack-tools/packs').filter(f => f.endsWith('.json')).sort().map(f => read('packs/' + f));
const published = packs.filter(p => p.metadata.status !== 'draft');
const { species, decks, symbiosis, paths } = buildIndexes(published.map(p => bundlePack(p, taxa, interactions)));
const { positionals: [kind, ...words], values: { json, verbose } } = parseArgs({
  options: { json: { type: 'boolean' }, verbose: { type: 'boolean' } }, allowPositionals: true,
});
const query = words.join(' ').trim().toLowerCase();
const preview = list => verbose ? list : list.slice(0, 10);
const names = t => [t.id, t.latin_name, ...Object.values(t.common_name ?? {}), ...t.aliases ?? []]
  .filter(Boolean).map(s => s.toLowerCase());

function taxon() {
  const exact = taxa.filter(t => names(t).includes(query));
  const matches = exact.length ? exact : taxa.filter(t => names(t).some(n => n.includes(query)));
  if (!matches.length) return null;
  if (matches.length > 1) return { matches: matches.length, ids: preview(matches.map(t => t.id)) };
  const { id, common_name, latin_name, aliases, taxonomic_group } = matches[0];
  const records = packs.flatMap(p => (p.guides ?? []).filter(g => g.species.some(t => t.id === id))
    .map(g => ({ region: g.region, status: p.metadata.status })));
  const links = interactions.filter(a => a.source === id || a.targets.includes(id) ||
    (a.targets.includes(taxonomic_group) && records.some(r => a.regions.includes(r.region))));
  return { id, common_name, latin_name, aliases: aliases ?? [], taxonomic_group, records,
    decks: decks.filter(d => d.species.includes(id)).map(d => d.id),
    linkCount: links.length, links: verbose ? links : preview(links).map(a =>
      [a.source, a.verb, a.targets.join(','), a.regions.join(',')].join(' ')) };
}

function deckReport() {
  const deck = decks.find(d => d.id === query);
  if (!deck) return null;
  const local = speciesIn(deck, species);
  const { available, needs, depth, symbiosis: links } = deckWeb(local,
    symbiosis.filter(s => !s.regions || s.regions.includes(deck.region)), deck.grazer);
  const rows = links.filter(s => deck.species.includes(s.source) && s.targets.length);
  const connected = new Set(rows.flatMap(s => [s.source, ...s.targets]));
  const isolated = deck.species.filter(id => !connected.has(id));
  const blocked = available.filter(s => !depth.has(s.id)).map(({ id }) => ({
    id, missing: needs.get(id)?.filter(n => !n.providers.some(p => depth.has(p))) ?? ['no local food'],
  }));
  return { deck: deck.id, region: deck.region, species: local.length, links: rows.length,
    isolatedCount: isolated.length, isolated: preview(isolated), reachable: depth.size,
    blockedCount: blocked.length, blocked: preview(blocked),
    ...(verbose && { dependencies: Object.fromEntries(needs), depth: Object.fromEntries(depth) }) };
}

function mapReport() {
  const local = decks.filter(d => d.region === query);
  if (!published.some(p => p.guides.some(g => g.region === query))) return null;
  const places = local.map(d => ({ id: d.id, species: d.species.length, lands: d.lands.map(l => ({ ...l, ...(l.begins_as && { can_be: [...reachableTypes(l.begins_as, l.changes ?? [])] }) })), starts: d.starts?.map(s => s.id) }));
  const overlap = local.flatMap((d, i) => local.slice(i + 1).map(other => {
    const shared = d.species.filter(id => other.species.includes(id));
    return { between: [d.id, other.id], shared: shared.length, ...(verbose && { ids: shared }) };
  }));
  return { region: query, places, overlap, paths: paths.filter(p => local.some(d => p.between.includes(d.id))) };
}

const result = query && ({ species: taxon, deck: deckReport, map: mapReport })[kind]?.();
if (!result) {
  console.error('Supply a matching species name, deck ID or region ID. Decks: ' + decks.map(d => d.id).join(', '));
  process.exitCode = 1;
} else console.log(JSON.stringify(result, null, json ? 0 : 2));
