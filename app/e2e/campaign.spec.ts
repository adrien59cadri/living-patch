import { pondPlayer } from '../sim/audit/pondPlayer';
import { meadowPlayer } from '../sim/audit/meadowPlayer';
import { test, expect } from './fixtures';
import { readFileSync } from 'node:fs';
import { buildIndexes } from '../src/data';
import { choose } from '../sim/audit/bot';
import { bankMixOf } from '../src/lib/bankMix';
import { campaignBoard, newCampaign } from '../src/lib/campaign';
import { play, startGame } from '../src/lib/game';
import { floodedBankTree } from '../src/lib/dryCreek';
import { damBuilders, isOver, nameOf } from '../src/lib/ground';
import { seededRandom } from '../src/lib/random';
import { replayGame } from '../src/lib/replayGame';
import { LONG_RULES } from '../src/lib/rules';
import { makeMove, stateAt, timelineOf } from '../src/lib/timeline';
import { MARSH, POND } from '../src/lib/water';
import type { Move } from '../src/lib/board';

const setUp = (isOn: boolean) => [
  ['living-patch-game-guide', '{"done":true}'],
  ...(isOn ? [['living-patch-preferences', JSON.stringify({ showThumbnailsInList: false, ecologicalStatusMode: 'all', betaCampaign: true })]] : []),
];
const dryReplay = 'story_dry_creek/wild/long-dry2~dry_thicket/36/evf201e2p0la1a2f259esecseselsea0f235elsesea0f177ep1la0f189a1f239egsesesa2f232ege3te2p2a3f249a4f257e12a0e3sesesa4f177a2ep4a0f227a1e4//kfirst_stream+volunteer,pull,crew,cull,hunt';

const blockExternalImages = (page: import('@playwright/test').Page) => page.route('**/*', route => {
  const request = route.request();
  return request.resourceType() === 'image' && !['localhost', '127.0.0.1'].includes(new URL(request.url()).hostname)
    ? route.fulfill({ contentType: 'image/png', body: 'unavailable' }) : route.continue();
});

test('the stream-bank guide explains roots and their limits on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await blockExternalImages(page);
  await page.goto('/#/learn/stream-banks');
  await expect(page.getByRole('heading', { name: 'Roots hold a stream bank' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Look for a mix' })).toBeVisible();
  await expect(page.getByText(/not a guarantee that any bank will withstand every flood/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'USDA: soft rush and its roots' })).toHaveAttribute('href', /cs_juef\.pdf$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

const resumeStory = async (page: import('@playwright/test').Page) => {
  const levels = page.getByRole('region', { name: 'Campaign levels' });
  await expect(levels.or(page.getByRole('region', { name: 'Goals of this chapter' }))).toBeVisible();
  if (await levels.isVisible()) {
    await levels.getByRole('button', { name: /Level 1:/ }).click();
    await page.getByRole('region', { name: 'Campaign map' }).getByRole('button', { name: /^Begin / }).click();
  }
};

test('the first creek shows the missing bank mix, guide and changing roots on a phone', async ({ page }) => {
  const data = buildIndexes([JSON.parse(readFileSync('public/packs/0-base.json', 'utf8'))]);
  const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
  const seed = 'long-story001~empty_bank';
  const board = campaignBoard(campaign, 'story_creek', { seed, moves: [], rules: LONG_RULES },
    { ...data, decks: data.storyDecks })!;
  const random = seededRandom(seed);
  let state = startGame(board);
  const moves: Move[] = [];
  const states: Move[][] = [[]];
  while (state.turn < 80 && !states[3]) {
    const move = choose(board, state, 'care', random);
    state = play(board, state, move);
    moves.push(move);
    const count = Object.values(bankMixOf(state.patch)).filter(Boolean).length;
    states[count] ??= [...moves];
  }
  expect(states[3]).toBeDefined();
  await blockExternalImages(page);
  await page.addInitScript(({ seed, rules }) => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    if (!localStorage.getItem('living-patch-game-story-campaign-v2')) localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify({
      id: 'first_stream', done: 0, isPlaying: true, chosen: [], from: 0, seconds: 0,
      games: { story_creek: { seed, moves: [], rules, campaignKnownAtStart: [] } },
    }));
  }, { seed, rules: LONG_RULES });
  for (const height of [640, 740]) {
    await page.setViewportSize({ width: 360, height });
    await page.goto('/#/play/story-map');
    await resumeStory(page);
    const goals = page.getByRole('region', { name: 'Goals of this chapter' });
    await expect(goals).toContainText('Missing: deep-rooted rush, bank shrub, bank tree');
    await page.getByRole('button', { name: /^Show water ·/ }).click();
    await expect(page.getByText(/Bank roots: 0 of 3/)).toBeVisible();
    await expect(page.locator('body')).not.toContainText(/beavers?/i);
    await expect(page.getByRole('link', { name: 'Field guide: roots and the bank' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    if (process.env.BANK_PICTURE_DIR) await page.screenshot({ path: `${process.env.BANK_PICTURE_DIR}/bank-empty-360x${height}.png`, fullPage: true });
  }
  await page.evaluate(moves => {
    const key = 'living-patch-game-story-campaign-v2';
    const save = JSON.parse(localStorage.getItem(key)!);
    save.games.story_creek.moves = moves;
    localStorage.setItem(key, JSON.stringify(save));
  }, states[3]);
  await page.reload();
  await resumeStory(page);
  const water = page.getByRole('button', { name: /^Show water ·/ });
  if (await water.isVisible()) await water.click();
  await expect(page.getByText(/Bank roots: 3 of 3.*mix of roots/)).toBeVisible();
  if (process.env.BANK_PICTURE_DIR) await page.screenshot({ path: `${process.env.BANK_PICTURE_DIR}/bank-mix-360x740.png`, fullPage: true });
  await page.getByRole('link', { name: 'Field guide: roots and the bank' }).click();
  await expect(page.getByRole('heading', { name: 'Roots hold a stream bank' })).toBeVisible();
  await expect(page.getByText(/Game rule · Grow a deep-rooted rush/)).toBeVisible();
  await page.getByRole('link', { name: 'Back to patch' }).click();
  await expect(page.getByRole('region', { name: 'Goals of this chapter' })).toContainText('Rush, shrub and tree');
});

test('a first-creek species card does not mention beavers', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await blockExternalImages(page);
  await page.addInitScript(rules => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify({
      id: 'first_stream', done: 0, isPlaying: true, chosen: [], from: 0, seconds: 0,
      games: { story_creek: { seed: 'long-first1~empty_bank', moves: [], rules, campaignKnownAtStart: [] } },
    }));
  }, LONG_RULES);
  await page.goto('/#/play/story-map');
  await resumeStory(page);
  await page.getByRole('button', { name: 'Read more about Black Willow' }).click();
  const dialog = page.getByRole('dialog', { name: 'About Black Willow' });
  await expect(dialog).toContainText('catkins');
  await expect(dialog).not.toContainText(/beavers?/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.setViewportSize({ width: 360, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('campaign levels form an accessible route through each state on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await blockExternalImages(page);
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play');
  await page.getByRole('link', { name: /Story campaign/ }).click();
  const levels = page.getByRole('region', { name: 'Campaign levels' });
  const stations = levels.getByRole('listitem');
  const first = levels.getByRole('button', { name: /Level 1:/ });
  await expect(stations).toHaveCount(2);
  await expect(first).toHaveAccessibleName('Level 1: The first stream 4 patches · Open');
  await expect(stations.nth(1)).toContainText('Level 2');
  await expect(stations.nth(1)).toContainText('Locked');
  await expect(stations.nth(1).getByText('🔒')).toBeVisible();
  await expect(stations.nth(1).getByText('Locked', { exact: true })).toHaveClass('sr-only');
  await expect(stations.nth(1).getByRole('button')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/task-188-open-360x740.png`, fullPage: true });

  await first.click();
  const map = page.getByRole('region', { name: 'Campaign map' });
  await expect(map).toBeVisible();
  await expect(map.getByRole('button', { name: '1. The creek, Open, upstream creek' })).toBeVisible();
  const lockedStation = map.getByRole('button', { name: '2. The dry creek, Locked until the previous patch is finished, downstream creek' });
  await expect(lockedStation).toBeVisible();
  await expect(lockedStation.getByText(/Locked until/)).toHaveClass('sr-only');
  const lockedPatch = map.getByRole('listitem').nth(1);
  await expect(lockedPatch.getByText('🔒')).toBeVisible();
  await expect(lockedPatch.getByText(/Locked until/)).toHaveClass('sr-only');
  await expect(map.getByText('🔒').first()).toBeVisible();
  await expect(map.getByText('Bare banks wash away in every storm. Invasive plants crowd in, deer overrun what is left, and hardly any animal lives here.')).toBeVisible();
  await expect(map.getByText('A creek through a drained wetland. It runs dry in summer and floods in a flash when it rains. Invasive plants and deer have taken over, and no life is left in the water. Rebuild the wetland: it will hold water and calm the floods.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  if (process.env.TASK_189_PICTURE_DIR) await page.screenshot({ path: `${process.env.TASK_189_PICTURE_DIR}/task-189-locked-open-360x740.png`, fullPage: true });
  await page.setViewportSize({ width: 360, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await expect(lockedStation).toBeVisible();
  if (process.env.TASK_189_PICTURE_DIR) await page.screenshot({ path: `${process.env.TASK_189_PICTURE_DIR}/task-189-locked-open-360x640.png`, fullPage: true });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.getByRole('button', { name: 'Begin An empty bank' }).click();
  await page.reload();
  await expect(first).toHaveAccessibleName('Level 1: The first stream 4 patches · In progress');
  await first.click();
  await page.getByRole('button', { name: 'Begin An empty bank' }).click();
  await expect(page.getByRole('heading', { name: 'An empty bank', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '← Back to the level map' }).click();
  await page.getByRole('button', { name: '← Campaign levels' }).click();
  await expect(first).toContainText('In progress');

  const creek = { seed: 'long-story001~empty_bank', rules: 34, moves: [], campaignKnownAtStart: [] };
  const dryCreek = { seed: 'long-dry1~dry_thicket', rules: 34, moves: [], campaignKnownAtStart: [] };
  await page.evaluate(save => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(save)), {
    id: 'first_stream', done: 5, isPlaying: false, chosen: [], from: 0, seconds: 12,
    games: { story_creek: creek, story_dry_creek: dryCreek },
  });
  await page.setViewportSize({ width: 360, height: 640 });
  await page.reload();
  await expect(first).toHaveAccessibleName('Level 1: The first stream 4 patches · In progress');
  await expect(stations.nth(1)).toContainText('Locked');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/task-188-done-360x640.png`, fullPage: true });
  await first.click();
  await expect(page.getByRole('region', { name: 'Campaign map' })).toBeVisible();
});

test('the campaign is available from the menu without Settings', async ({ page }) => {
  await page.addInitScript(items => { for (const [k, v] of items) if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, setUp(false));
  await page.goto('/#/play');
  await expect(page.getByRole('heading', { name: 'Build a Patch' })).toBeVisible();
  await page.getByRole('link', { name: /Bring the creek back/ }).click();
  await page.getByRole('button', { name: 'Turn it on and play' }).click();
  await expect(page.getByRole('region', { name: 'Next mission' })).toContainText('The broken dam');
});

test('a mission advances one turn at a time, keeps its moves over refresh, and starts over', async ({ page }) => {
  await blockExternalImages(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(items => { for (const [k, v] of items) localStorage.setItem(k, v); }, setUp(true));
  await page.goto('/#/play/story');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.getByRole('heading', { name: 'The broken dam' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Wait:/ })).toHaveCount(0);
  for (let turn = 0; turn < 3; turn++) await page.getByRole('button', { name: 'End turn' }).click();
  await expect(page.getByRole('region', { name: 'Last move' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.reload();
  await expect(page.getByRole('button', { name: '↶ Undo' })).toBeEnabled();
  await page.getByText('Is this mission going wrong?').click();
  await expect(page.getByRole('button', { name: 'Move on anyway' })).toBeDisabled();
  await page.getByRole('button', { name: /Try it again/ }).click();
  await expect(page.getByRole('button', { name: '↶ Undo' })).toBeHidden();
  // The map knows nothing of it
  expect(await page.evaluate(() => localStorage.getItem('living-patch-game-long-v1'))).toBeNull();
});

test('a decision leads to the next mission, with its news', async ({ page }) => {
  const moves = Array.from({ length: 40 }, () => ({ type: 'end' }));
  await page.addInitScript(items => { for (const [k, v] of items) if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [...setUp(true),
    ['living-patch-game-campaign-v1', JSON.stringify({ id: 'creek_year_one', done: 0, isPlaying: true, chosen: [], from: 0, seconds: 0, games: { beaver_pond: { seed: 'long-abcde~broken_dam', rules: 24, moves } } })]]);
  await page.goto('/#/play/story');
  await page.getByText('Is this mission going wrong?').click();
  await page.getByRole('button', { name: 'Move on anyway' }).click();
  const end = page.getByRole('region', { name: 'End of the mission' });
  await expect(end.getByRole('button', { name: 'Choose one to go on' })).toBeDisabled();
  await end.getByRole('radio', { name: /To the creek/ }).check();
  await end.getByRole('button', { name: 'Go on with the year' }).click();
  await expect(page.getByRole('region', { name: 'Next mission' })).toContainText('The volunteers have dug out the knotweed.');
  await expect(page.getByRole('region', { name: 'The year' })).toContainText('You chose: To the creek');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.getByRole('heading', { name: 'Bare banks' })).toBeVisible();
  await page.goto('/#/play/story');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bare banks' })).toBeVisible();
});

test('a story map keeps borrowed test patches and the trial separate', async ({ page }) => {
  test.setTimeout(30000);
  await page.setViewportSize({ width: 360, height: 740 });
  await blockExternalImages(page);
  await page.route('**/packs/0-base.json', async route => {
    const response = await route.fetch();
    const pack = await response.json();
    const first = { ...pack.data.decks.find((d: { id: string }) => d.id === 'pennypack'), id: 'test_story_first', name: 'Test first patch', campaign_only: true };
    const second = { ...pack.data.decks.find((d: { id: string }) => d.id === 'beaver_pond'), id: 'test_story_second', name: 'Test second patch', campaign_only: true };
    const original = pack.data.campaigns[0];
    const step = original.steps[0];
    pack.data.campaigns = pack.data.campaigns.filter((c: { story?: boolean }) => !c.story);
    pack.data.decks.push(first, second);
    pack.data.campaigns.push({ ...original, id: 'test_story', story: true, name: 'Test campaign', steps: [
      { ...step, id: 'first', name: 'First patch', place: first.id, start: undefined, choice: undefined },
      { ...step, id: 'second', name: 'Second patch', place: second.id, start: undefined, choice: undefined },
    ] });
    await route.fulfill({ response, json: pack });
  });

  const trial = JSON.stringify({ id: 'creek_year_one', done: 0, isPlaying: false, chosen: [], from: 0, seconds: 0, games: {} });
  const oldStory = JSON.stringify({ id: 'test_story', done: 1, isPlaying: false, chosen: [], from: 0, seconds: 0, games: {} });
  await page.addInitScript(({ saved, old }) => {
    if (!localStorage.getItem('living-patch-game-guide')) localStorage.setItem('living-patch-game-guide', '{"done":true}');
    if (!localStorage.getItem('living-patch-game-world-v1')) localStorage.setItem('living-patch-game-world-v1', '{"freshStart":true}');
    if (!localStorage.getItem('living-patch-game-campaign-v1')) localStorage.setItem('living-patch-game-campaign-v1', saved);
    if (!localStorage.getItem('living-patch-game-story-campaign-v1')) localStorage.setItem('living-patch-game-story-campaign-v1', old);
  }, { saved: trial, old: oldStory });
  await page.goto('/#/play');
  await page.getByRole('link', { name: /Story campaign/ }).click();
  await page.getByRole('button', { name: /Level 1: Test campaign/ }).click();
  const map = page.getByRole('region', { name: 'Campaign map' });
  await expect(page.getByRole('status')).toContainText('The story campaign has changed');
  await expect(map.getByRole('button', { name: 'Begin First patch' })).toBeVisible();
  await expect(map.locator('ol').getByText('Locked until the previous patch is finished')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await map.getByRole('button', { name: 'Begin First patch' }).click();
  await expect(page.getByRole('heading', { name: 'First patch' })).toBeVisible();
  await page.reload();
  await resumeStory(page);
  await expect(page.getByRole('heading', { name: 'First patch' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('living-patch-game-campaign-v1'))).toBe(trial);
  expect(await page.evaluate(() => localStorage.getItem('living-patch-game-story-campaign-v1'))).toBe(oldStory);
  await page.goto('/#/play/long');
  await expect(page.getByText('Test first patch')).toHaveCount(0);
  await expect(page.getByText('Test second patch')).toHaveCount(0);
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByText('Test first patch')).toHaveCount(0);
  await expect(page.getByText('Test second patch')).toHaveCount(0);
  await page.evaluate(() => localStorage.setItem('living-patch-game-story-campaign-v2', '{broken'));
  await page.goto('/#/play/story-map');
  await expect(page.getByRole('alert')).toContainText('kept unchanged');
  expect(await page.evaluate(() => localStorage.getItem('living-patch-game-story-campaign-v2'))).toBe('{broken');
  for (const invalid of [
    { id: 'test_story', done: 0, chosen: [], games: [] },
    { id: 'test_story', done: 0, isPlaying: true, chosen: [], from: 0, seconds: 0, games: {} },
    { id: 'test_story', done: 0, isPlaying: true, chosen: [], from: 1, seconds: 0,
      games: { test_story_first: { seed: 'long-a', rules: 29, moves: [], campaignKnownAtStart: [] } } },
    { id: 'test_story', done: 1, isPlaying: false, chosen: [], from: 0, seconds: 0, games: {} },
  ]) {
    const raw = JSON.stringify(invalid);
    await page.evaluate(raw => localStorage.setItem('living-patch-game-story-campaign-v2', raw), raw);
    await page.reload();
    await expect(page.getByRole('alert')).toContainText('kept unchanged');
    expect(await page.evaluate(() => localStorage.getItem('living-patch-game-story-campaign-v2'))).toBe(raw);
  }
});

test('the drawn stream shows each patch and its progress at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await blockExternalImages(page);
  await page.route('**/packs/0-base.json', async route => {
    const response = await route.fetch();
    const pack = await response.json();
    const first = { ...pack.data.decks.find((d: { id: string }) => d.id === 'pennypack'), id: 'map_first', name: 'The creek', campaign_only: true };
    const second = { ...pack.data.decks.find((d: { id: string }) => d.id === 'beaver_pond'), id: 'map_second', name: 'Dry creek', campaign_only: true };
    const original = pack.data.campaigns[0];
    const step = original.steps[0];
    pack.data.decks.push(first, second);
    pack.data.campaigns = [{ ...original, id: 'map_test', story: true, name: 'The first stream', next: undefined, steps: [
      { ...step, id: 'first', name: 'First patch', place: first.id, start: undefined, choice: undefined },
      { ...step, id: 'second', name: 'Second patch', place: second.id, start: undefined, choice: undefined },
    ] }];
    await route.fulfill({ response, json: pack });
  });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/story-map');
  await page.getByRole('button', { name: /Level 1: The first stream/ }).click();
  const map = page.getByRole('region', { name: 'Campaign map' });
  const first = map.getByRole('button', { name: /1\. The creek/ });
  const second = map.getByRole('button', { name: /2\. Dry creek/ });
  await expect(first).toHaveAccessibleName('1. The creek, Open, upstream creek');
  await expect(second).toHaveAccessibleName('2. Dry creek, Locked until the previous patch is finished, downstream creek');
  await second.click();
  await expect(map.getByRole('button', { name: 'Begin First patch' })).toBeVisible();
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/campaign-map-locked.png`, fullPage: true });

  const game = { seed: 'long-map', rules: LONG_RULES, moves: [], campaignKnownAtStart: [] };
  const save = { id: 'map_test', done: 1, isPlaying: false, chosen: [], from: 0, seconds: 0, games: { map_first: game } };
  await page.evaluate(value => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(value)), save);
  await page.reload();
  await page.getByRole('button', { name: /Level 1: The first stream/ }).click();
  await expect(first).toHaveAccessibleName('1. The creek, Finished, upstream creek');
  await expect(second).toHaveAccessibleName('2. Dry creek, Open, downstream creek');
  await page.setViewportSize({ width: 360, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await expect(map.getByRole('button', { name: 'Begin Second patch' })).toBeVisible();

  await page.evaluate(value => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(value)),
    { ...save, done: 2, games: { ...save.games, map_second: game } });
  await page.reload();
  await page.getByRole('button', { name: /Level 1: The first stream/ }).click();
  await expect(second).toHaveAccessibleName('2. Dry creek, Finished, downstream restored pond');
  await expect(map.getByRole('img', { name: /flows down to the restored pond/ })).toBeVisible();
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/campaign-map-restored.png`, fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the first story creek opens from the map with the dry creek locked', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await blockExternalImages(page);
  await page.addInitScript(items => { for (const [k, v] of items) localStorage.setItem(k, v); }, setUp(false));
  await page.goto('/#/play/story-map');
  await page.getByRole('button', { name: /Level 1: The first stream/ }).click();
  const map = page.getByRole('region', { name: 'Campaign map' });
  await expect(map).toContainText('A meadow and a fishing pond lie above the creek.');
  await expect(map).not.toContainText(/invented|imaginary/i);
  await expect(map.locator('li')).toHaveCount(4);
  await expect(map).toContainText('The dry creek');
  await expect(map).toContainText('Locked until the previous patch is finished');
  await expect(map.getByRole('button', { name: 'Begin An empty bank' })).toBeVisible();
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/campaign-map-current.png`, fullPage: true });
  await map.getByRole('button', { name: '1. The creek, Open, upstream creek' }).click();
  await expect(page.getByRole('heading', { name: 'An empty bank', exact: true })).toBeVisible();
  await expect(page.getByText('3 turns in which no weed stays')).toBeVisible();
  await expect(page.getByText('Grow a mix to hold the bank')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  const pulls = page.getByRole('button', { name: /^Pull out for/ });
  await expect(pulls).toHaveCount(2);
  await pulls.first().click();
  await expect(pulls).toHaveCount(1);
  await page.reload();
  await resumeStory(page);
  await expect(page.getByRole('heading', { name: 'An empty bank', exact: true })).toBeVisible();
  await expect(pulls).toHaveCount(1);
});

test('four patches share one landscape at phone and laptop widths', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await blockExternalImages(page);
  await page.addInitScript(items => { for (const [k, v] of items) localStorage.setItem(k, v); }, setUp(false));
  await page.goto('/#/play/story-map');
  await page.getByRole('button', { name: /Level 1: The first stream/ }).click();
  const map = page.getByRole('region', { name: 'Campaign map' });
  await expect(page.getByText('Choose a map drawing')).toHaveCount(0);
  for (const [width, height] of [[360, 740], [360, 640], [412, 915], [1366, 768]]) {
    await page.setViewportSize({ width, height });
    await expect(map.getByRole('button', { name: '1. The creek, Open, upstream creek' })).toBeVisible();
    await expect(map.getByRole('button', { name: /2\. The dry creek, Locked/ })).toBeVisible();
    await expect(map.getByRole('button', { name: '3. Meadow, Locked until the dry creek is finished, upstream meadow' })).toBeVisible();
    await expect(map.getByRole('button', { name: '4. Fishing pond, Locked until the dry creek is finished, upstream fishing pond' })).toBeVisible();
    await expect(map.getByRole('button', { name: /Begin (The first rotation|The green water)/ })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const river = map.getByRole('img', { name: /a trickle/ });
    await expect(river).toBeVisible();
    if (process.env.MAP_PICTURE_DIR) {
      await river.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/task-202-${width}x${height}.png` });
    }
  }
});

test('story levels and scoped restarts are confirmed and stay on the campaign save', async ({ page }) => {
  test.setTimeout(30000);
  await page.setViewportSize({ width: 360, height: 740 });
  await blockExternalImages(page);
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-long-v1', '{"kept":"long"}');
    localStorage.setItem('living-patch-game-v14', '{"kept":"daily"}');
    localStorage.setItem('living-patch-game-world-v1', '{"kept":"archive"}');
    localStorage.setItem('living-patch-game-campaign-v1', '{"kept":"trial"}');
    localStorage.setItem('living-patch-records-v1', '{"kept":"achievements"}');
    localStorage.setItem('living-patch-life-list', '{"kept":"sightings"}');
    const creek = { seed: 'long-story001~empty_bank', rules: 34, moves: [], campaignKnownAtStart: [] };
    const dryCreek = { seed: 'long-dry1~dry_thicket', rules: 34, moves: [], campaignKnownAtStart: [] };
    localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify({
      id: 'first_stream', done: 5, isPlaying: false, chosen: [], from: 0, seconds: 12,
      games: { story_creek: creek, story_dry_creek: dryCreek },
    }));
  });
  await page.goto('/#/play/story-map');
  const levels = page.getByRole('region', { name: 'Campaign levels' });
  await expect(levels.getByRole('button', { name: /Level 1: The first stream/ })).toBeVisible();
  const lockedLevel = levels.getByRole('listitem').nth(1);
  await expect(lockedLevel.getByText('🔒')).toBeVisible();
  await expect(lockedLevel.getByText('Locked', { exact: true })).toHaveClass('sr-only');
  await expect(lockedLevel.getByText('Not decided yet')).toBeVisible();
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/task-186-levels-360x740.png`, fullPage: true });
  await levels.getByRole('button', { name: /Level 1: The first stream/ }).click();
  const map = page.getByRole('region', { name: 'Campaign map' });
  await expect(map.getByRole('button', { name: /Restart The creek/ })).toBeVisible();
  await expect(map.getByRole('button', { name: /Restart The dry creek/ })).toBeVisible();
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/task-186-map-360x740.png`, fullPage: true });

  const original = await page.evaluate(() => localStorage.getItem('living-patch-game-story-campaign-v2'));
  await map.getByRole('button', { name: 'Restart The creek' }).click();
  await expect(map.getByRole('status')).toContainText('Other patches stay');
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/task-186-restart-creek-360x740.png`, fullPage: true });
  await map.getByRole('button', { name: 'Keep this patch' }).click();
  expect(await page.evaluate(() => localStorage.getItem('living-patch-game-story-campaign-v2'))).toBe(original);
  await map.getByRole('button', { name: 'Restart The creek' }).click();
  await map.getByRole('button', { name: 'Restart patch' }).click();
  const afterCreek = await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-story-campaign-v2')!));
  expect(afterCreek.done).toBe(0);
  expect(afterCreek.games.story_creek).toBeUndefined();
  expect(afterCreek.games.story_dry_creek).toBeDefined();
  await expect(map.getByRole('button', { name: /The dry creek, Locked until the previous patch is finished/ })).toBeVisible();

  await map.getByRole('button', { name: '← Campaign levels' }).click();
  const campaignOriginal = await page.evaluate(() => localStorage.getItem('living-patch-game-story-campaign-v2'));
  await levels.getByRole('button', { name: 'Restart campaign' }).click();
  await expect(levels.getByRole('status')).toContainText('every story level, patch, and choice');
  await levels.getByRole('button', { name: 'Keep campaign' }).click();
  expect(await page.evaluate(() => localStorage.getItem('living-patch-game-story-campaign-v2'))).toBe(campaignOriginal);
  await levels.getByRole('button', { name: 'Restart campaign' }).click();
  await levels.getByRole('button', { name: 'Restart campaign' }).click();
  const afterCampaign = await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-story-campaign-v2')!));
  expect(afterCampaign).toEqual({});

  await page.evaluate(() => {
    const creek = { seed: 'long-story001~empty_bank', rules: 34, moves: [], campaignKnownAtStart: [] };
    const dryCreek = { seed: 'long-dry1~dry_thicket', rules: 34, moves: [], campaignKnownAtStart: [] };
    localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify({
      id: 'first_stream', done: 5, isPlaying: false, chosen: [], from: 0, seconds: 12,
      games: { story_creek: creek, story_dry_creek: dryCreek },
    }));
  });
  await page.reload();
  await levels.getByRole('button', { name: /Level 1: The first stream/ }).click();
  await page.setViewportSize({ width: 360, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await map.getByRole('button', { name: 'Restart level' }).click();
  await expect(map.getByRole('status')).toContainText('clears all patches and all progress');
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/task-186-restart-level-360x640.png`, fullPage: true });
  await map.getByRole('button', { name: 'Keep level' }).click();
  await expect(map.getByRole('button', { name: 'Restart level' })).toBeVisible();
  await map.getByRole('button', { name: 'Restart level' }).click();
  await map.getByRole('button', { name: 'Restart level' }).click();
  const afterLevel = await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-story-campaign-v2')!));
  expect(afterLevel.done).toBe(0);
  expect(afterLevel.games).toEqual({});
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  expect(await page.evaluate(() => [
    localStorage.getItem('living-patch-game-long-v1'),
    localStorage.getItem('living-patch-game-v14'),
    localStorage.getItem('living-patch-game-world-v1'),
    localStorage.getItem('living-patch-game-campaign-v1'),
    localStorage.getItem('living-patch-records-v1'),
    localStorage.getItem('living-patch-life-list'),
  ])).toEqual(['{"kept":"long"}', '{"kept":"daily"}', '{"kept":"archive"}', '{"kept":"trial"}', '{"kept":"achievements"}', '{"kept":"sightings"}']);
});

test('story beats use the selected French language', async ({ page }) => {
  await blockExternalImages(page);
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-preferences', JSON.stringify({ speciesLanguage: 'fr' }));
  });
  await page.goto('/#/play/story-map');
  await page.getByRole('button', { name: /Level 1: The first stream/ }).click();
  await page.getByRole('button', { name: 'Begin Une berge dénudée' }).click();
  await expect(page.getByRole('heading', { name: 'Une berge dénudée', exact: true })).toBeVisible();
  await expect(page.getByText('Le ruisseau coule encore. Les cerfs broutent les jeunes pousses, et les plantes envahissantes prennent le reste.')).toBeVisible();
});

test('the dry creek opens, warns about flooding and unlocks the meadow on a phone', async ({ page }) => {
  test.setTimeout(30000);
  const data = buildIndexes([JSON.parse(readFileSync('public/packs/0-base.json', 'utf8'))]);
  const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
  const replayed = replayGame(dryReplay, data);
  expect(replayed.error).toBeUndefined();
  const line = replayed.line!;
  const breaks = line.moves.flatMap((move, i) => move.type === 'goOn' ? [i] : []);
  expect(breaks).toHaveLength(2);
  expect(isOver(stateAt(line))).toBe(true);
  const warning = line.states.findIndex((state, i) => i > breaks[1] && state.water === MARSH
    && damBuilders(replayed.board!, state) >= 4 && floodedBankTree(state, POND));
  expect(warning).toBeGreaterThan(breaks[1]);
  const previous = { seed: 'long-old~empty_bank', rules: 32, moves: [], campaignKnownAtStart: [] };
  const save = (length: number, done: number, from: number) => ({
    ...newCampaign(campaign), done, from, isPlaying: true,
    games: {
      story_creek: previous,
      story_dry_creek: { seed: replayed.code!.seed, rules: replayed.code!.rules, campaignKnownAtStart: replayed.code!.campaignKnownAtStart, moves: line.moves.slice(0, length) },
    },
  });
  await page.route('**/*', route => {
    const request = route.request();
    return request.resourceType() === 'image' && !['localhost', '127.0.0.1'].includes(new URL(request.url()).hostname)
      ? route.fulfill({ contentType: 'image/png', body: 'unavailable' }) : route.continue();
  });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(saved => {
    if (!localStorage.getItem('living-patch-game-guide')) localStorage.setItem('living-patch-game-guide', '{"done":true}');
    if (!localStorage.getItem('living-patch-game-story-campaign-v2')) localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(saved));
  }, save(0, 2, 0));
  await page.goto('/#/play/story-map');
  await resumeStory(page);
  await expect(page.getByRole('heading', { name: 'The thicket', exact: true })).toBeVisible();
  await expect(page.getByText('This creek was drained and its trees were cut. It runs dry in summer, floods in heavy rain, and little lives here.', { exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Choose one' }).getByRole('button', { name: /^Wait:/ })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Dry creek stages' })).toContainText('0 of 3 thirds open');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  if (process.env.DRY_CREEK_PICTURE) await page.screenshot({ path: '/tmp/dry-creek-start-360x740.png', fullPage: true });
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.getByRole('button', { name: /Invite for 6 effort/ }).click();
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.getByRole('button', { name: /Mow a third for 4 effort/ }).click();
  await expect(page.getByRole('region', { name: 'Dry creek stages' })).toContainText('1 of 3 thirds open');

  await page.evaluate(saved => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(saved)), save(breaks[0], 2, 0));
  await page.reload();
  await resumeStory(page);
  await page.getByRole('button', { name: 'Continue to Young trees' }).click();
  await expect(page.getByRole('heading', { name: 'Young trees', exact: true })).toBeVisible();
  await page.evaluate(saved => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(saved)), save(breaks[1], 3, breaks[0] + 1));
  await page.reload();
  await resumeStory(page);
  await page.getByRole('button', { name: 'Continue to The builders' }).click();
  await expect(page.getByRole('heading', { name: 'The builders', exact: true })).toBeVisible();
  await page.evaluate(saved => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(saved)), save(warning, 4, breaks[1] + 1));
  await page.reload();
  await resumeStory(page);
  await expect(page.getByRole('region', { name: 'Dry creek stages' })).toContainText('may die standing, leaving nesting holes');
  await page.setViewportSize({ width: 360, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  if (process.env.DRY_CREEK_PICTURE) await page.screenshot({ path: '/tmp/dry-creek-warning-360x640.png', fullPage: true });
  await page.evaluate(saved => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(saved)), save(line.moves.length, 4, breaks[1] + 1));
  await page.reload();
  await resumeStory(page);
  const end = page.getByRole('region', { name: 'End of the mission' });
  await expect(end.getByRole('button', { name: 'Back to the map' })).toBeVisible();
  await end.getByRole('button', { name: 'Back to the map' }).click();
  await expect(page.getByRole('region', { name: 'Campaign map' })).toContainText('Begin The first rotation');
});

for (const firstUpstream of ['pond', 'meadow']) test('a player can complete all four patches on a phone with ' + firstUpstream + ' first', async ({ page }) => {
  test.setTimeout(240000);
  page.setDefaultTimeout(8000);
  const data = buildIndexes([JSON.parse(readFileSync('public/packs/0-base.json', 'utf8'))]);
  const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
  const seed = 'long-dry2~empty_bank';
  const firstBoard = campaignBoard(campaign, 'story_creek', { seed, moves: [], rules: LONG_RULES }, { ...data, decks: data.storyDecks })!;
  const random = seededRandom(seed);
  let first = timelineOf(firstBoard, [])!;
  if (firstUpstream === 'pond') first = makeMove(firstBoard, first, { type: 'cull' })!;
  let firstBeat = false;
  while (stateAt(first).turn < 120) {
    for (let n = 0; n < 100; n++) {
      const move = choose(firstBoard, stateAt(first), 'care', random);
      if (move.type === 'end') break;
      first = makeMove(firstBoard, first, move)!;
    }
    first = makeMove(firstBoard, first, { type: 'end' })!;
    if (!isOver(stateAt(first))) continue;
    if (firstBeat) break;
    firstBeat = true;
    first = makeMove(firstBoard, first, { type: 'goOn' })!;
  }
  expect(firstBeat && isOver(stateAt(first))).toBe(true);
  const replayed = replayGame(dryReplay, data);
  expect(replayed.error).toBeUndefined();
  await page.route('**/*', route => {
    const request = route.request();
    return request.resourceType() === 'image' && !['localhost', '127.0.0.1'].includes(new URL(request.url()).hostname)
      ? route.fulfill({ contentType: 'image/png', body: 'unavailable' }) : route.continue();
  });
  await page.setViewportSize({ width: 360, height: 640 });
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    Math.random = () => parseInt('dry2', 36) / 36 ** 4;
  });
  await page.goto('/#/play/story-map');
  await page.getByRole('button', { name: /Level 1: The first stream/ }).click();
  async function checkFirstCreekWaterHelp() {
    const help = page.getByRole('button', { name: /^Water ·/ }).locator('..')
      .getByRole('button', { name: 'Learn more: Floods and bare banks' });
    await expect(help).toBeVisible();
    await expect(page.getByRole('button', { name: /Learn more:.*(beaver|dam|pond)/i })).toHaveCount(0);
    await help.click();
    const dialog = page.getByRole('dialog', { name: 'Floods and bare banks' });
    await expect(dialog).toContainText('water stored out of what fits');
    await expect(dialog).not.toContainText(/beaver|dam|pond/i);
    await dialog.getByRole('button', { name: 'Back to the game' }).click();
  }
  async function playLine(board: typeof firstBoard, line: typeof first, place: string) {
    for (const [index, move] of line.moves.entries()) {
      if (move.type === 'end') await page.getByRole('button', { name: 'End turn' }).click();
      else if (move.type === 'add') await page.getByRole('button', { name: `Add ${nameOf(board, move.id)} for` }).click();
      else if (move.type === 'fence') {
        await page.getByRole('region', { name: 'Your patch' }).getByRole('button', { name: nameOf(board, move.id) }).click();
        await page.getByRole('button', { name: /^Fence it/ }).click();
      } else if (move.type === 'pull') {
        await page.getByRole('button', { name: new RegExp(`^Pull out for .*${nameOf(board, move.id)}`) }).click();
      } else if (move.type === 'volunteer') await page.getByRole('button', { name: /^Invite for/ }).click();
      else if (move.type === 'cull') await page.getByRole('button', { name: /^Reduce herd for/ }).click();
      else if (move.type === 'hunt') await page.getByRole('button', { name: /^Yearly hunt for/ }).click();
      else if (move.type === 'mow_part') await page.getByRole('button', { name: /Mow (a|left|middle|right) third for/ }).click();
      else if (move.type === 'skim') await page.getByRole('button', { name: /^Skim algae for/ }).click();
      else if (move.type === 'runoff_cut') await page.getByRole('button', { name: /^Cut fertilizer runoff for/ }).click();
      else if (move.type === 'landing') await page.getByRole('button', { name: /^Open fishing spot for/ }).click();
      else if (move.type === 'mow_plan') await page.getByRole('button', { name: /Automatic mowing for/ }).click();
      else if (move.type === 'crew') await page.getByRole('button', { name: /^Train volunteers to pull weeds for/ }).click();
      else if (move.type === 'swap') await page.getByRole('button', { name: /^Swap all cards/ }).click();
      else if (move.type === 'goOn') {
        await page.getByRole('button', { name: /Continue to (Life returns|Young trees|The builders|A living refuge|Room to fish)/ }).click();
        if (place === 'story_creek') await checkFirstCreekWaterHelp();
      }
      else throw new Error(`Unexpected replay move: ${move.type}`);
      if (place === 'story_fishing') {
        await expect(page.locator('body')).not.toContainText(/beaver|fish ladder/i);
        if (move.type === 'goOn') {
          const spot = page.getByRole('button', { name: /^Open fishing spot for/ });
          await expect(spot).toBeVisible();
          for (const height of [740, 640]) {
            await page.setViewportSize({ width: 360, height });
            await spot.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }));
            if (height === 640) await page.evaluate(() => window.scrollBy(0, -108));
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
            if (process.env.POND_PICTURES && firstUpstream === 'pond') await page.screenshot({ path: '../docs/screenshots/task-195-pond-360x' + height + '.png' });
          }
        }
      }
      if (place === 'story_meadow' && move.type === 'goOn') {
        const mowing = page.getByRole('button', { name: /Automatic mowing for/ });
        await expect(mowing).toBeVisible();
        for (const height of [740, 640]) {
          await page.setViewportSize({ width: 360, height });
          await mowing.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center' }));
          if (height === 640) await page.evaluate(() => window.scrollBy(0, -115));
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
          if (process.env.MEADOW_PICTURES) await page.screenshot({ path: '../docs/screenshots/task-194-meadow-360x' + height + '.png' });
        }
      }
      const savedMoves = await page.evaluate(id => JSON.parse(localStorage.getItem('living-patch-game-story-campaign-v2')!).games[id].moves.length, place);
      expect(savedMoves, `${place} ${index}: ${move.type}`).toBe(index + 1);
      if (place === 'story_creek') await expect(page.locator('body')).not.toContainText(/beaver/i);
    }
  }
  await page.getByRole('button', { name: 'Begin An empty bank' }).click();
  await checkFirstCreekWaterHelp();
  const reduce = page.getByRole('button', { name: /^Reduce herd for 3/ });
  await expect(reduce).toBeEnabled();
  if (firstUpstream === 'pond') {
    for (const height of [740, 640]) {
      await page.setViewportSize({ width: 360, height });
      await reduce.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
      if (process.env.HERD_PICTURES) await page.screenshot({ path: '../docs/screenshots/task-207-herd-360x' + height + '.png' });
    }
  }
  await playLine(firstBoard, first, 'story_creek');
  await page.getByRole('region', { name: 'End of the mission' }).getByRole('button', { name: 'Back to the map' }).click();
  await page.getByRole('button', { name: 'Begin The thicket' }).click();
  await playLine(replayed.board!, replayed.line!, 'story_dry_creek');
  const end = page.getByRole('region', { name: 'End of the mission' });
  await end.getByRole('button', { name: 'Back to the map' }).click();
  await expect(page.getByRole('region', { name: 'Campaign map' })).toContainText('Begin The first rotation');
  const landscape = page.getByRole('region', { name: 'Campaign map' });
  await expect(landscape.getByRole('button', { name: '3. Meadow, Open' })).toBeVisible();
  await expect(landscape.getByRole('button', { name: '4. Fishing pond, Open' })).toBeVisible();
  async function fish() {
    await page.getByRole('button', { name: 'Begin The green water' }).click();
    const game = await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-story-campaign-v2')!).games.story_fishing);
    const pond = campaignBoard(campaign, 'story_fishing', game, { ...data, decks: data.storyDecks })!;
    const line = pondPlayer(pond);
    expect(stateAt(line).fishing?.streak).toBe(5);
    await page.reload();
    await resumeStory(page);
    await playLine(pond, line, 'story_fishing');
    await end.getByRole('button', { name: 'Back to the map' }).click();
    await expect(landscape.getByRole('button', { name: '4. Fishing pond, Finished' })).toBeVisible();
  }
  if (firstUpstream === 'pond') await fish();
  await page.getByRole('button', { name: 'Begin The first rotation' }).click();
  const game = await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-story-campaign-v2')!).games.story_meadow);
  const meadow = campaignBoard(campaign, 'story_meadow', game, { ...data, decks: data.storyDecks })!;
  const line = meadowPlayer(meadow, game.seed, true);
  expect(stateAt(line).long?.hasMowing).toBe(true);
  expect(stateAt(line).meadow?.streak).toBe(6);
  await playLine(meadow, line, 'story_meadow');
  await end.getByRole('button', { name: 'Back to the map' }).click();
  if (firstUpstream === 'meadow') await fish();
  await expect(page.getByRole('region', { name: 'Campaign map' })).toContainText('Another map will follow');
  await expect(landscape.getByRole('button', { name: '3. Meadow, Finished' })).toBeVisible();
  await page.getByRole('button', { name: 'Restart Meadow' }).click();
  await expect(page.getByRole('button', { name: 'Restart patch', exact: true })).toBeVisible();
  if (process.env.MEADOW_MAP_PICTURES && firstUpstream === 'meadow') {
    for (const height of [640, 740]) {
      await page.setViewportSize({ width: 360, height });
      const target = height === 640 ? page.getByRole('button', { name: 'Restart patch', exact: true }) : landscape;
      await target.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.screenshot({ path: '../docs/screenshots/task-194-map-360x' + height + '.png' });
    }
  }
  await page.getByRole('button', { name: 'Restart patch', exact: true }).click();
  await expect(landscape.getByRole('button', { name: '3. Meadow, Open' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Begin The first rotation' })).toBeVisible();
});

test('a story mission summarizes the whole creek after its second beat', async ({ page }) => {
  const data = buildIndexes([JSON.parse(readFileSync('public/packs/0-base.json', 'utf8'))]);
  const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
  const seed = 'long-story001~empty_bank';
  const board = campaignBoard(campaign, 'story_creek', { seed, moves: [], rules: LONG_RULES }, { ...data, decks: data.storyDecks })!;
  const random = seededRandom(seed);
  let line = timelineOf(board, [])!;
  let firstBeat: typeof line | undefined;
  while (stateAt(line).turn < 120) {
    for (let n = 0; n < 100; n++) {
      const move = choose(board, stateAt(line), 'care', random);
      if (move.type === 'end') break;
      line = makeMove(board, line, move)!;
    }
    line = makeMove(board, line, { type: 'end' })!;
    if (!isOver(stateAt(line))) continue;
    if (firstBeat) break;
    firstBeat = line;
    line = makeMove(board, line, { type: 'goOn' })!;
  }
  expect(firstBeat).toBeDefined();
  expect(stateAt(line).long?.chapter).toBe(2);
  expect(isOver(stateAt(line))).toBe(true);
  const save = (moves: typeof line.moves, done: number, from: number) => ({
    ...newCampaign(campaign), done, from, isPlaying: true,
    games: { story_creek: { seed, rules: LONG_RULES, campaignKnownAtStart: [], moves } },
  });
  await blockExternalImages(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(saved => {
    if (!localStorage.getItem('living-patch-game-guide')) localStorage.setItem('living-patch-game-guide', '{"done":true}');
    if (!localStorage.getItem('living-patch-game-story-campaign-v2')) localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(saved));
  }, save(firstBeat!.moves, 0, 0));
  await page.goto('/#/play/story-map');
  await resumeStory(page);
  await expect(page.getByRole('region', { name: 'Beat complete' })).toContainText('The bank is green again.');
  await expect(page.getByRole('region', { name: 'End of the mission' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Continue to Life returns' }).click();
  await expect(page.getByRole('heading', { name: 'Life returns', exact: true })).toBeVisible();
  await page.evaluate(saved => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(saved)),
    save(line.moves, 1, firstBeat!.moves.length + 1));
  await page.reload();
  await resumeStory(page);
  const end = page.getByRole('region', { name: 'End of the mission' });
  await expect(end.getByRole('heading', { name: /Mission complete/ })).toBeFocused();
  await expect(end.getByRole('heading', { name: 'The web you built' })).toBeVisible();
  await expect(end.getByRole('heading', { name: 'The work that changed the most' })).toBeVisible();
  await expect(end.getByText('47 effort added by volunteers')).toBeVisible();
  await expect(end.getByText('37 plant cards added')).toBeVisible();
  await expect(end.getByText('Learned here').first()).toBeVisible();
  await expect(end.getByRole('heading', { name: 'The patch before and after' })).toBeVisible();
  await expect(end.getByRole('button', { name: 'Back to the map' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  if (process.env.MISSION_PICTURE) await page.screenshot({ path: '../docs/screenshots/task-166-mission-360.png', fullPage: true });
  await page.setViewportSize({ width: 360, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await expect(end.getByRole('button', { name: 'Back to the map' })).toBeVisible();
  await end.getByRole('button', { name: 'Back to the map' }).click();
  await expect(page.getByRole('region', { name: 'Campaign map' })).toContainText('Finished');
});
