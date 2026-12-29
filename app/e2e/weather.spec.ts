import { test, expect } from './fixtures';

test('water opens once, previews the outlet without spending, then follows End and reload', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    if (!localStorage.getItem('living-patch-game-long-v1')) localStorage.setItem('living-patch-game-long-v1',
      JSON.stringify({ beaver_pond: { game: { seed: 'long-p3100', rules: 24, moves: [] } } }));
  });
  await page.goto('/#/play/long/beaver_pond');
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
  await toggle.click();
  await expect(land.getByText(/Dam is sound. You can mend it once it leaks/)).toBeVisible();
  await expect(land.getByRole('button', { name: /^Stays a pond, one step lower/ })).toBeVisible();
  await land.getByText('How this works', { exact: true }).click();
  await expect(land.getByText(/4 stored .* evaporation/)).toBeVisible();
  const job = land.getByRole('button', { name: /^Pond becomes a marsh.*Open outlet/ });
  await expect(job).toContainText('Ends at 2/2');
  await expect(toggle).toContainText('4/4');
  await job.click();
  await expect(land.getByText(/Ends at 2 of 2/)).toBeVisible();
  await page.getByRole('button', { name: 'End turn' }).click();
  await expect(toggle).toContainText('Marsh');
  await expect(toggle).toContainText('2/2');
  await toggle.click();
  await expect(land.getByRole('button', { name: /^Fills again when it rains/ })).toBeVisible();
  await page.reload();
  await expect(toggle).toContainText('2/2');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
