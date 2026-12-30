import { test, expect } from './fixtures';

const setUp = (isOn: boolean) => [
  ['living-patch-game-guide', '{"done":true}'],
  ...(isOn ? [['living-patch-preferences', JSON.stringify({ showThumbnailsInList: false, ecologicalStatusMode: 'all', betaCampaign: true })]] : []),
];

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
  await expect(map.getByText('Locked until the previous patch is finished')).toBeVisible();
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

test('the first story creek opens from the map with the dry creek still unavailable', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(items => { for (const [k, v] of items) localStorage.setItem(k, v); }, setUp(false));
  await page.goto('/#/play/story-map');
  const map = page.getByRole('region', { name: 'Campaign map' });
  await expect(map.locator('li')).toHaveCount(2);
  await expect(map).toContainText('Dry creek');
  await expect(map).toContainText('Not yet available');
  await map.getByRole('button', { name: 'Begin An empty bank' }).click();
  await expect(page.getByRole('heading', { name: 'An empty bank', exact: true })).toBeVisible();
  await expect(page.getByText('3 turns without weeds')).toBeVisible();
  await expect(page.getByText('3 kinds of plants that hold the bank')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'An empty bank', exact: true })).toBeVisible();
});
