import { test, expect } from './fixtures';

test('opt in, play eleven years on a phone, and leave no game behind', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/reef');
  await page.getByRole('button', { name: 'Turn it on and play' }).click();
  const storage = () => page.evaluate(() => JSON.stringify(localStorage));
  const before = await storage();
  for (let i = 1; i <= 6; i++) {
    for (const name of ['Reef A', 'Reef B']) {
      await page.getByRole('region', { name }).getByRole('button', { name: i % 2 ? /Lay shell/ : /Survey/ }).click();
    }
    await page.getByText('End year ' + i).click();
  }
  await page.getByText('Send here').first().click();
  await expect(page.getByRole('row')).toHaveCount(12);
  expect(await storage()).toEqual(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.getByText(/See real reefs/).click();
  await expect(page.getByText('Oyster monitoring report, 2025', { exact: false })).toBeVisible();
});

test('Pennsylvania opens the reef trial without touching a patch', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: /Oyster reef/ }).click();
  const games = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('living-patch-game-'))));
  const before = await games();
  await page.getByRole('button', { name: 'Turn it on and play' }).click();
  await expect(page.getByText(/Year 1 ·/)).toBeVisible();
  expect(await games()).toEqual(before);
});
