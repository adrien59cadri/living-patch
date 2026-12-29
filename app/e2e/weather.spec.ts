import { test, expect } from './fixtures';

test('water opens once, previews the outlet without spending, then follows End and reload', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    if (!localStorage.getItem('living-patch-game-long-v1')) localStorage.setItem('living-patch-game-long-v1',
      JSON.stringify({ beaver_pond: { game: { seed: 'long-p3100', rules: 24, moves: [] } } }));
  });
  await page.goto('/#/play/long/beaver_pond');
  const level = page.getByRole('button', { name: /^Show water/ });
  await expect(level).toContainText('Pond 4/4');
  const land = page.getByRole('region', { name: 'Look after the land' });
  const toggle = land.getByRole('button', { name: /^Water ·/ });
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toContainText('4/4');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await land.getByRole('button', { name: /Learn more: Beavers/ }).click();
  const help = page.getByRole('dialog');
  await expect(help.getByRole('heading', { name: 'In the game' })).toBeInViewport();
  await expect(help).toContainText(/In the game.*Open outlet.*Mend the dam.*In real life/s);
  await help.getByRole('button', { name: 'Back to the game' }).click();
  await level.click();
  await expect(toggle).toBeInViewport();
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await level.click();
  await expect(land.getByText(/Dam is sound. You can mend it once it leaks/)).toBeVisible();
  await expect(land.getByRole('button', { name: /^Stays a pond, one step lower/ })).toBeVisible();
  await land.getByText('How this works', { exact: true }).click();
  await expect(land.getByText(/4 stored .* evaporation/)).toBeVisible();
  const job = land.getByRole('button', { name: /^Pond becomes a marsh.*Open outlet/ });
  await expect(job).toContainText('Ends at 2/2');
  await expect(toggle).toContainText('4/4');
  await job.click();
  await expect(level).toContainText('Pond 4 · max 2 · −2');
  await expect(land.getByText(/Ends at 2 of 2/)).toBeVisible();
  await page.getByRole('button', { name: 'End turn' }).click();
  await expect(level).toContainText('Marsh 2/2');
  await expect(toggle).toContainText('Marsh');
  await expect(toggle).toContainText('2/2');
  await toggle.click();
  await expect(land.getByRole('button', { name: /^Fills again when it rains/ })).toBeVisible();
  await page.reload();
  await expect(toggle).toContainText('2/2');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the top bar shares the leak warning and opens the box in Let them come', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-preferences', '{"allPlaces":true}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({
      'beaver_pond/wild': { game: { seed: 'long-p3100', rules: 24, moves: [{ type: 'end' }, { type: 'end' }, { type: 'end' }] } },
    }));
  });
  await page.goto('/#/play/world/northeast_pa/beaver_pond');
  const level = page.getByRole('button', { name: /^Show water/ });
  await expect(level).toContainText('⚠');
  const toggle = page.getByRole('button', { name: /^Water ·/ });
  await expect(toggle).toContainText('⚠');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await level.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the daily patch keeps its original bar', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/today');
  await expect(page.getByText(/Turn 1 of /).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /^Show water/ })).toHaveCount(0);
});
