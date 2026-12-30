import { test, expect } from './fixtures';
import { readFileSync } from 'node:fs';
import { buildIndexes } from '../src/data';
import { choose } from '../sim/audit/bot';
import { campaignBoard, newCampaign } from '../src/lib/campaign';
import { isOver } from '../src/lib/ground';
import { seededRandom } from '../src/lib/random';
import { LONG_RULES } from '../src/lib/rules';
import { makeMove, stateAt, timelineOf } from '../src/lib/timeline';

const setUp = (isOn: boolean) => [
  ['living-patch-game-guide', '{"done":true}'],
  ...(isOn ? [['living-patch-preferences', JSON.stringify({ showThumbnailsInList: false, ecologicalStatusMode: 'all', betaCampaign: true })]] : []),
];

const blockExternalImages = (page: import('@playwright/test').Page) => page.route('**/*', route => {
  const request = route.request();
  return request.resourceType() === 'image' && !['localhost', '127.0.0.1'].includes(new URL(request.url()).hostname)
    ? route.fulfill({ contentType: 'image/png', body: 'unavailable' }) : route.continue();
});

test('the campaign is available from the menu without Settings', async ({ page }) => {
  await page.addInitScript(items => { for (const [k, v] of items) if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, setUp(false));
  await page.goto('/#/play');
  await expect(page.getByRole('heading', { name: 'Build a Patch' })).toBeVisible();
  await page.getByRole('link', { name: /Bring the creek back/ }).click();
  await page.getByRole('button', { name: 'Turn it on and play' }).click();
  await expect(page.getByRole('region', { name: 'Next mission' })).toContainText('The broken dam');
});

test('a mission is played, kept over a refresh, and started over', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(items => { for (const [k, v] of items) localStorage.setItem(k, v); }, setUp(true));
  await page.goto('/#/play/story');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.getByRole('heading', { name: 'The broken dam' })).toBeVisible();
  await page.getByRole('button', { name: 'Wait' }).click();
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
  const map = page.getByRole('region', { name: 'Campaign map' });
  await expect(page.getByRole('status')).toContainText('The story campaign has changed');
  await expect(map.getByRole('button', { name: 'Begin First patch' })).toBeVisible();
  await expect(map.locator('ol').getByText('Locked until the previous patch is finished')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await map.getByRole('button', { name: 'Begin First patch' }).click();
  await expect(page.getByRole('heading', { name: 'First patch' })).toBeVisible();
  await page.reload();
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
  const map = page.getByRole('region', { name: 'Campaign map' });
  const first = map.getByRole('button', { name: /1\. The creek/ });
  const second = map.getByRole('button', { name: /2\. Dry creek/ });
  await expect(first).toHaveAccessibleName('1. The creek, Open, upstream creek');
  await expect(second).toHaveAccessibleName('2. Dry creek, Locked until the previous patch is finished, downstream dry creek');
  await second.click();
  await expect(map.getByRole('button', { name: 'Begin First patch' })).toBeVisible();
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/campaign-map-locked.png`, fullPage: true });

  const game = { seed: 'long-map', rules: LONG_RULES, moves: [], campaignKnownAtStart: [] };
  const save = { id: 'map_test', done: 1, isPlaying: false, chosen: [], from: 0, seconds: 0, games: { map_first: game } };
  await page.evaluate(value => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(value)), save);
  await page.reload();
  await expect(first).toHaveAccessibleName('1. The creek, Finished, upstream creek');
  await expect(second).toHaveAccessibleName('2. Dry creek, Open, downstream dry creek');
  await page.setViewportSize({ width: 360, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await expect(map.getByRole('button', { name: 'Begin Second patch' })).toBeVisible();

  await page.evaluate(value => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(value)),
    { ...save, done: 2, games: { ...save.games, map_second: game } });
  await page.reload();
  await expect(second).toHaveAccessibleName('2. Dry creek, Finished, downstream restored pond');
  await expect(map.locator('svg ellipse')).toBeVisible();
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/campaign-map-restored.png`, fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the first story creek opens from the map with the dry creek still unavailable', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await blockExternalImages(page);
  await page.addInitScript(items => { for (const [k, v] of items) localStorage.setItem(k, v); }, setUp(false));
  await page.goto('/#/play/story-map');
  const map = page.getByRole('region', { name: 'Campaign map' });
  await expect(map.locator('li')).toHaveCount(2);
  await expect(map).toContainText('Dry creek');
  await expect(map).toContainText('Not yet available');
  await expect(map.getByRole('button', { name: 'Begin An empty bank' })).toBeVisible();
  if (process.env.MAP_PICTURE_DIR) await page.screenshot({ path: `${process.env.MAP_PICTURE_DIR}/campaign-map-current.png`, fullPage: true });
  await map.getByRole('button', { name: '1. The creek, Open, upstream creek' }).click();
  await expect(page.getByRole('heading', { name: 'An empty bank', exact: true })).toBeVisible();
  await expect(page.getByText('3 turns without weeds')).toBeVisible();
  await expect(page.getByText('3 kinds of plants that hold the bank')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'An empty bank', exact: true })).toBeVisible();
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
  await expect(page.getByRole('region', { name: 'Beat complete' })).toContainText('The bank is green again.');
  await expect(page.getByRole('region', { name: 'End of the mission' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Continue to Life returns' }).click();
  await expect(page.getByRole('heading', { name: 'Life returns', exact: true })).toBeVisible();
  await page.evaluate(saved => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(saved)),
    save(line.moves, 1, firstBeat!.moves.length + 1));
  await page.reload();
  const end = page.getByRole('region', { name: 'End of the mission' });
  await expect(end.getByRole('heading', { name: /Mission complete/ })).toBeFocused();
  await expect(end.getByRole('heading', { name: 'The web you built' })).toBeVisible();
  await expect(end.getByRole('heading', { name: 'The work that changed the most' })).toBeVisible();
  await expect(end.getByText('45 effort added by volunteers')).toBeVisible();
  await expect(end.getByText('38 plant cards added')).toBeVisible();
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
