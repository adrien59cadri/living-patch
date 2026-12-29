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
