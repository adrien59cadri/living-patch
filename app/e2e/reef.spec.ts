import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 360, height: 820 } });

test('the old address opens the map and the reef plays in both long modes', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/reef');
  const button = (name: RegExp) => page.getByRole('button', { name }).first();
  await button(/Show Oyster reef/).click();
  await expect(page.getByRole('heading', { name: /Oyster reef/ })).toBeVisible();
  await button(/^Play here$/).click();
  await expect(page).toHaveURL(/world\/northeast_pa\/oyster_reef/);
  const tide = button(/^Show water/);
  await expect(tide).toContainText('Oyster reef 2/2 · 0');
  await button(/^Water ·/).click();
  await tide.click();
  await expect(button(/^Water ·/)).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText(/Tide in/).first()).toBeVisible();
  await expect(page.getByText(/Tide out/).first()).toBeVisible();
  await expect(page.getByRole('region', { name: 'Places this patch opens' })).toHaveCount(0);
  await expect(button(/Bring young oysters/)).toHaveCount(0);
  await button(/Lay shell/).click();
  await expect(button(/Bring young oysters/)).toBeVisible();
  await button(/^Survey/).click();
  await button(/^End turn/).click();
  await expect(page.getByText(/Chapter 1 · Turn 2/).first()).toBeVisible();
  await button(/Bring young oysters/).click();
  await expect(page.getByText(/3 brought/).first()).toBeVisible();
  await button(/Graphs/).click();
  await page.getByText('Young oysters by origin').click();
  await expect(page.getByRole('columnheader', { name: 'Wild' })).toBeVisible();
  await button(/Story/).click();
  await expect(page.getByText(/brought young recorded/).first()).toBeVisible();
  await page.goto('/#/play/long/oyster_reef');
  await expect(button(/Lay shell/)).toBeVisible();
  await expect(button(/deer|fence|pull weeds/i)).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
