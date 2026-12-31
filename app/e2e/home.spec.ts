import { test, expect } from './fixtures';

test('the home page leads to the species and to the game', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Food chain of the day' }).getByRole('link')).toHaveCount(4);
  // Nothing sticks out on a small phone
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

  await page.getByRole('searchbox', { name: 'Find a species' }).fill('monarch');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/species\?q=monarch/);
  await expect(page.getByText('Monarch Butterfly', { exact: true })).toBeVisible();
  await expect(page.getByText('Pileated Woodpecker', { exact: true })).toHaveCount(0);

  await page.goto('/#/');
  await page.getByRole('link', { name: 'Play your first patch' }).click();
  await expect(page).toHaveURL(/#\/play\/story-map$/);
  await expect(page.getByRole('region', { name: 'Campaign levels' })).toBeVisible();
  await page.getByRole('button', { name: /Level 1:/ }).click();
  await page.getByRole('button', { name: /^Begin / }).click();
  await expect(page.getByRole('heading', { name: 'An empty bank', exact: true })).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText(/beaver/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.goto('/#/');
  await expect(page.getByRole('link', { name: 'Go on with the campaign' })).toHaveAttribute('href', '#/play/story-map');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Play' }).click();
  await expect(page.getByRole('region', { name: 'Skirmish' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Today's patch/ })).toBeVisible();
  await page.setViewportSize({ width: 360, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('someone who has played goes on with their long game', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-place', '{"id":"meadow"}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({ meadow: { game: { seed: 'long-abcde', rules: 24, moves: [{ type: 'end' }, { type: 'end' }] } } }));
  });
  await page.goto('/');
  await page.getByRole('link', { name: /^Go on: .*, turn 3$/ }).click();
  await expect(page).toHaveURL(/#\/play\/long\/meadow$/);
  await expect(page.getByText(/Turn 3\b/).first()).toBeVisible();
});

test('old links to the list still work', async ({ page }) => {
  await page.goto('/#/?form=butterfly');
  await expect(page).toHaveURL(/#\/species\?form=butterfly/);
  await expect(page.getByText('Monarch Butterfly', { exact: true })).toBeVisible();
});

test('the old guided-game link still opens the Skirmish guide', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play?guide=1');
  await expect(page).toHaveURL(/#\/play\/today\?guide=1$/);
  await expect(page.getByRole('region', { name: 'Guided game' })).toContainText('Skirmish: your first patch');
});
