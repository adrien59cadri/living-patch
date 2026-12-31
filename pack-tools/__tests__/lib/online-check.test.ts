import { describe, expect, it } from 'vitest';
import { claimsOf, hasFailed, hasQuote, isBlocked, isSpeciesName, iucnIn, judgeName, summarizeFindings, wordsOf } from '../../lib/online-check.js';
import { loadDataset } from '../../lib/dataset.js';
import path from 'path';
import { fileURLToPath } from 'url';

it('includes each sourced regional plant fact in quote checks', () => {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const claims = claimsOf(loadDataset(root));
  expect(claims.filter(c => c.what.startsWith('plant_buttonbush ')).map(c => c.what)).toEqual([
    'plant_buttonbush soil', 'plant_buttonbush shade',
  ]);
  expect(claims.some(c => c.what === 'plant_soft-rush root_depth' && !!c.evidence.quote)).toBe(true);
});

it('does not count an inaccessible source as wrong or missing', () => {
  expect(summarizeFindings([
    { level: 'error', text: 'page gone' },
    { level: 'warning', text: 'name needs review' },
    { level: 'unavailable', text: 'refused' },
  ])).toEqual({ wrong: 1, review: 1, unavailable: 1 });
});

it('passes when a site shuts out scripts, but not when a check broke off', () => {
  const refused = summarizeFindings([{ level: 'unavailable', text: 'answered 403' }]);
  expect(hasFailed(refused)).toBe(false);
  expect(hasFailed(refused, { isStrict: true })).toBe(true);
  expect(hasFailed(refused, { isUnfinished: true })).toBe(true);
  expect(hasFailed(summarizeFindings([{ level: 'error', text: 'page gone' }]))).toBe(true);
});

describe('finding a quote', () => {
  const page = wordsOf('<p>Black Bears forage on the <i>flowering spikes</i><sup class="reference">[3]</sup> — after hibernation.</p><script>var no = "secret words"</script>');

  it('looks past markup, footnotes and punctuation', () => {
    expect(hasQuote(page, 'forage on the flowering spikes - after hibernation')).toBe(true);
  });

  it('takes an ellipsis for words left out', () => {
    expect(hasQuote(page, 'Black Bears… after hibernation')).toBe(true);
  });

  it('misses a quote that was changed, is only in code, or is empty', () => {
    expect(hasQuote(page, 'Black Bears eat the flowering spikes')).toBe(false);
    expect(hasQuote(page, 'secret words')).toBe(false);
    expect(hasQuote(page, '…')).toBe(false);
  });
});

describe('a page that is not the page', () => {
  it('is told from a real one', () => {
    expect(isBlocked('Request unsuccessful. Incapsula incident ID: 2215-42')).toBe(true);
    expect(isBlocked('Yellow-banded bumble bees visit goldenrod in the fall. '.repeat(10))).toBe(false);
  });
});

describe('judging a name', () => {
  it('accepts brown algae in Chromista without loosening ordinary plant checks', () => {
    const wrack = { id: 'plant_bladder-wrack', latin_name: 'Fucus vesiculosus' };
    const match = { matchType: 'EXACT', kingdom: 'Chromista', class: 'Phaeophyceae' };
    expect(judgeName({ ...wrack, form: 'algae' }, match)).toBeNull();
    expect(judgeName({ ...wrack, form: 'tree' }, match)?.level).toBe('error');
    expect(judgeName({ ...wrack, form: 'algae' }, { ...match, status: 'SYNONYM' })?.level).toBe('warning');
  });

  const frog = { id: 'amphibian_pig-frog', latin_name: 'Lithobates grylio' };

  it('accepts one that is known and of the right kind', () => {
    expect(judgeName(frog, { matchType: 'EXACT', status: 'ACCEPTED', class: 'Amphibia' })).toBeNull();
  });

  it('rejects one of another kind of life', () => {
    expect(judgeName(frog, { matchType: 'EXACT', status: 'ACCEPTED', class: 'Aves' })?.level).toBe('error');
  });

  it('points out names that are unknown or have changed', () => {
    expect(judgeName(frog, { matchType: 'HIGHERRANK' })?.level).toBe('warning');
    expect(judgeName(frog, { matchType: 'EXACT', status: 'SYNONYM', class: 'Amphibia', species: 'Rana grylio' })?.text).toContain('Rana grylio');
  });

  it('leaves wider groups alone', () => {
    expect(isSpeciesName('Solidago spp.')).toBe(false);
    expect(isSpeciesName('Astur cooperii')).toBe(true);
  });
});

describe('reading a conservation status', () => {
  it('takes only the IUCN rating', () => {
    expect(iucnIn('{{Speciesbox\n| status = VU\n| status_system = IUCN3.1\n}}')).toBe('VU');
    expect(iucnIn('| status = G3\n| status_system = TNC\n')).toBeNull();
    expect(iucnIn('no box')).toBeNull();
  });
});
