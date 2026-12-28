import { expect, test } from '@playwright/test';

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

test('a species and the volunteers in a topic lead to the same page', async ({ page }) => {
  await page.goto('/#/species/mammal_muskrat');
  await page.getByRole('link', { name: /Tinicum Marsh/ }).click();
  await expect(page.getByRole('link', { name: /John Heinz/ })).toBeVisible();
  await page.goto('/#/real?topic=volunteers');
  await expect(page.getByRole('link', { name: /6abc: volunteers/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  // Leaving it works too
  await page.getByRole('link', { name: 'Map of places' }).click();
  await expect(page.getByRole('heading', { name: 'Map of places' })).toBeVisible();
});
