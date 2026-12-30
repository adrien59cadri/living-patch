import { test, expect } from './fixtures';

test.use({ viewport: { width: 360, height: 740 } });

test('the map leads to what is true about a place, with sources', async ({ page }) => {
  await page.goto('/#/play/map');
  await page.getByRole('button', { name: /Oyster reef/ }).click();
  await page.getByRole('link', { name: /Learn more about the real place/ }).click();
  await expect(page.getByRole('heading', { name: 'In real life' })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Billion Oyster Project/ })).toBeVisible();
  // Only the place that was asked for is open
  await expect(page.getByRole('link', { name: /John Heinz/ })).toBeHidden();
});

test('the invented farm field is not presented as a real site', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-preferences', '{"showDevelopment":true,"allPlaces":true}'));
  await page.goto('/#/play/world/northeast_pa?place=worn_field');
  const field = page.getByRole('region', { name: 'Worn-out farm field' });
  await expect(field).toContainText('invented field');
  await expect(field.getByRole('link', { name: /Learn more about the real place/ })).toHaveCount(0);
  await field.getByRole('link', { name: /research behind this place/ }).click();
  await expect(page.getByText('This field is invented.', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: /Hawthorne Valley: native meadow trials/ })).toBeVisible();
});

test('a species and the volunteers in a topic lead to the same page', async ({ page }) => {
  await page.goto('/#/species/mammal_muskrat');
  await page.getByRole('link', { name: /^Tinicum Marsh$/ }).click();
  await expect(page.getByRole('link', { name: /John Heinz/ })).toBeVisible();
  await page.goto('/#/real?topic=volunteers');
  await expect(page.getByRole('link', { name: /6abc: volunteers/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  // Leaving it works too
  await page.getByRole('link', { name: 'Map of places' }).click();
  await expect(page.getByRole('heading', { name: 'Your world' })).toBeVisible();
});

test('tools link to the existing research and fit on a phone', async ({ page }) => {
  await page.goto('/#/real');
  await page.getByRole('link', { name: 'Tools and actions' }).click();
  await expect(page.getByRole('heading', { name: 'Tools and actions' })).toBeVisible();
  const mowing = page.locator('details[data-action-id="mow_part"]');
  await mowing.locator('summary').click();
  await expect(mowing).toContainText('Price: 4 effort');
  await expect(mowing).toContainText('Story campaign:');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await mowing.getByRole('link', { name: /Why a meadow does not stay a meadow/ }).click();
  await expect(page.getByRole('link', { name: /Pennsylvania Game Commission: mowing and wildlife/ })).toBeVisible();
});

test('a deck offers a map and a local need, a catalog-only species does not', async ({ page }) => {
  await page.goto('/#/species/mammal_muskrat');
  const game = page.getByRole('region', { name: 'In the game' });
  await expect(game).toContainText('Can appear at');
  await expect(game).toContainText('finds food in');
  await game.getByRole('link', { name: 'Play on the map for Tinicum Marsh' }).click();
  await expect(page).toHaveURL(/play\/world\/northeast_pa$/);
  await expect(page.getByRole('button', { name: /^Tinicum Marsh/ }).first()).toBeVisible();
  await page.goto('/#/species/invertebrate_eastern-elliptio');
  await expect(page.getByRole('region', { name: 'Learn more' })).toBeVisible();
  await expect(game).toHaveCount(0);
});
