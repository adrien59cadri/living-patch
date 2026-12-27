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
  await expect(page.getByRole('heading', { name: 'Build a Patch' })).toBeVisible();
});

test('someone who has played goes on with their long game', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-place', '{"id":"meadow"}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({ meadow: { game: { seed: 'long-abcde', rules: 15, moves: [{ type: 'end' }, { type: 'end' }] } } }));
  });
  await page.goto('/');
  await page.getByRole('link', { name: /^Go on: .*, turn 3$/ }).click();
  await expect(page.getByRole('button', { name: 'Long game' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/Turn 3\b/).first()).toBeVisible();
});

test('old links to the list still work', async ({ page }) => {
  await page.goto('/#/?form=butterfly');
  await expect(page).toHaveURL(/#\/species\?form=butterfly/);
  await expect(page.getByText('Monarch Butterfly', { exact: true })).toBeVisible();
});
