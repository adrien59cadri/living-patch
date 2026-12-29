import { test, expect } from './fixtures';

test('a rules 22 weather trial keeps its dam, undo and dry-turn reserve', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({
      beaver_pond: { game: { seed: 'long-' + (0.6).toString(36).slice(2, 7) + '!pond1', rules: 22, moves: [] } },
    }));
  });
  await page.goto('/#/play/long/beaver_pond');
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
  await expect(page.getByRole('button', { name: /^Weather and dams/ })).toHaveCount(0);
  await page.goto('/#/play/long/beaver_pond');
  await expect(land).toContainText('Pond · 3/3');
  await expect(land.getByRole('button', { name: /Raise the water/ })).toHaveCount(0);
});

test('rules 23 use water in a fresh pond without enabling a trial', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/long/beaver_pond');
  const land = page.getByRole('region', { name: 'Look after the land' });
  await expect(land.getByText('Water · 4 stored')).toBeVisible();
  await expect(land.getByRole('button', { name: /Raise the water/ })).toHaveCount(0);
  await land.getByRole('button', { name: /^Open outlet/ }).click();
  await expect(land.getByText(/Next 2 of 2/)).toBeVisible();
  await page.getByRole('button', { name: 'End turn' }).click();
  await expect(land.getByText('Water · 2 stored')).toBeVisible();
  await page.reload();
  await expect(land.getByText('Water · 2 stored')).toBeVisible();
});
