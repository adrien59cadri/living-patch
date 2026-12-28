import { test, expect } from './fixtures';

test('mend before a dry turn and retain weather after switching off', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/settings');
  await page.getByRole('button', { name: /^Weather and dams: off/ }).click();
  await page.goto('/#/play/long/beaver_pond');
  await page.getByRole('button', { name: 'New game' }).click();
  await page.evaluate(() => { Math.random = () => 0.6; });
  await page.getByRole('button', { name: /New patch/ }).click();
  const land = page.getByRole('region', { name: 'Look after the land' });
  await expect(land.getByText(/☀️ Dry/).first()).toBeVisible();
  const mend = land.getByRole('button', { name: /^Mend the dam/ });
  await mend.click();
  await expect(land).toContainText('holds through first dry turn');
  await page.getByRole('button', { name: 'Undo' }).click();
  await mend.click();
  await page.getByRole('button', { name: 'End turn' }).click();
  await expect(land).toContainText('Pond · 3/3');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.goto('/#/settings');
  await page.getByRole('button', { name: /^Weather and dams: on/ }).click();
  await page.goto('/#/play/long/beaver_pond');
  await expect(land).toContainText('Pond · 3/3');
  await expect(land.getByRole('button', { name: /Raise the water/ })).toHaveCount(0);
});
