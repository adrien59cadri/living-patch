import { test, expect } from '@playwright/test';

const bothPacks = () => {
  window.localStorage.setItem('living-patch-packs-v2', JSON.stringify({
    state: { enabledPackIds: ['0-base', 'france-base'] }, version: 0,
  }));
};

test('"What if it disappeared?" names the species that depend on it', async ({ page }) => {
  await page.goto('/#/species/plant_pawpaw');
  const toggle = page.getByRole('button', { name: /What if it disappeared/ });
  await expect(toggle).toContainText('1 could disappear too');
  await toggle.click();
  await expect(page.getByRole('heading', { name: 'Could disappear too' })).toBeVisible();
  await expect(page.getByRole('listitem').getByRole('link', { name: 'Zebra Swallowtail' })).toBeVisible();
});

test('the planting page ranks natives and filters by habitat', async ({ page }) => {
  await page.goto('/#/species');
  await page.getByRole('link', { name: 'Plant', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'What should I plant?' })).toBeVisible();
  const first = page.getByRole('listitem').first();
  await expect(first).toContainText(/Supports \d+ animals/);
  await first.getByRole('button', { name: /Show animals/ }).click();
  await expect(first.getByRole('listitem').first()).toBeVisible();

  await page.getByLabel('Kind of plant').selectOption('wildflower');
  await expect(page.getByRole('link', { name: 'Black Cherry' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Goldenrod' })).toBeVisible();
});

test('a species in two regions is one entry with a region switcher', async ({ page }) => {
  await page.addInitScript(bothPacks);
  await page.goto('/#/species');
  await expect(page.getByText('Red Admiral', { exact: true })).toHaveCount(1);
  await page.goto('/#/species/insect_red-admiral');
  const switcher = page.getByRole('group', { name: 'Region' });
  await expect(switcher.getByRole('button', { name: 'Eastern Pennsylvania' })).toHaveAttribute('aria-pressed', 'true');
  await switcher.getByRole('button', { name: 'France' }).click();
  await expect(switcher.getByRole('button', { name: 'France' })).toHaveAttribute('aria-pressed', 'true');
});

test('old species IDs still work in links and life lists', async ({ page }) => {
  await page.addInitScript(() => {
    if (window.localStorage.getItem('living-patch-life-list-v1')) return;
    window.localStorage.setItem('living-patch-life-list-v1', JSON.stringify({
      version: 1,
      state: {
        entries: [{ speciesId: 'butterfly_red-admiral', tier: 'noticed', sightingCount: 1, lastUpdated: 1, firstSightedDate: '2026-06-10' }],
        sightings: [{ id: 's1', speciesId: 'butterfly_red-admiral', date: '2026-06-10', createdAt: 1 }],
      },
    }));
  });
  await page.goto('/#/species/butterfly_red-admiral');
  await expect(page).toHaveURL(/insect_red-admiral/);
  await expect(page.getByRole('heading', { name: 'Red Admiral' })).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-life-list-v1')!).state);
  expect(stored.entries.map((e: { speciesId: string }) => e.speciesId)).toEqual(['insect_red-admiral']);
  expect(stored.sightings[0].speciesId).toBe('insect_red-admiral');
});
