import { test, expect } from './fixtures';

test.use({ serviceWorkers: 'allow' });

test('the app, its packs and its lazy pages work offline after one visit', async ({ page, context }) => {
  await page.goto('/#/species');
  await expect(page.getByText('Pileated Woodpecker', { exact: true })).toBeVisible();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });

  // Photos live on another host; leave them out so only the app itself is tested.
  await context.route(/https:\/\/(upload|thumb)\.wikimedia\.org\//, route => route.fulfill({ status: 200, body: '' }));
  await context.setOffline(true);

  await page.reload();
  await expect(page.getByText('Pileated Woodpecker', { exact: true })).toBeVisible();
  await page.goto('/#/species/insect_monarch-butterfly');
  await expect(page.getByRole('heading', { name: 'Monarch Butterfly' })).toBeVisible();
  await expect(page.locator('svg circle.diagram-node').first()).toBeVisible();
  await expect(page.getByRole('link', { name: /Inzilbeth/ })).toBeVisible();
  await page.getByRole('region', { name: 'Learn more' }).getByRole('link', { name: 'Credits' }).click();
  await expect(page.getByRole('heading', { name: 'Credits' })).toBeVisible();
  await page.getByText('Shapes and contributors').first().click();
  await expect(page.getByText(/Kamil S. Jaron/)).toBeVisible();
});
