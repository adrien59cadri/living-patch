import { test, expect } from './fixtures';

test('a whole game can be played, and the best score is kept', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Build a Patch' })).toBeVisible();

  for (let turn = 1; turn <= 10; turn++) {
    await expect(page.getByText(`Turn ${turn} of 10`)).toBeVisible();
    const add = page.getByRole('button', { name: /^Add .* points?$/ });
    if (await add.count() > 0) await add.first().click();
    else await page.getByRole('button', { name: /Swap all/ }).click();
  }

  const result = page.getByRole('region', { name: 'Result' });
  const best = (await result.getByText(/Your best for this patch/).textContent())!.match(/patch: (\d+)/)![1];
  expect(Number(best)).toBeGreaterThan(3);
  await result.getByRole('button', { name: 'Copy result' }).click();
  await expect(result.getByRole('status')).toBeVisible();

  await page.reload();
  await expect(page.getByText('Turn 1 of 10')).toBeVisible();
  await expect(page.getByText(`best ${best}`)).toBeVisible();
});
