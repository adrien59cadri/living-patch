import { test, expect } from './fixtures';

// What a visitor's browser holds from an earlier release, including a species ID that has since changed.
// If this fails, a release would lose people's sightings.
const LIFE_LIST = {
  state: {
    entries: ['insect_monarch-butterfly', 'mammal_coyote'].map(speciesId => ({
      speciesId, tier: 'noticed', firstSightedDate: '2026-05-01', sightingCount: 1, lastUpdated: 2,
    })),
    sightings: [
      { id: 'a', speciesId: 'insect_monarch-butterfly', date: '2026-05-01', createdAt: 1 },
      { id: 'b', speciesId: 'mammal_coyote', date: '2026-05-02', createdAt: 2 },
    ],
  },
  version: 1,
};

test('sightings saved by an earlier release are kept', async ({ page }) => {
  await page.addInitScript(saved => {
    if (!localStorage.getItem('living-patch-life-list-v1')) {
      localStorage.setItem('living-patch-life-list-v1', JSON.stringify(saved));
    }
  }, LIFE_LIST);

  await page.goto('/#/life-list');
  await expect(page.getByText('Monarch Butterfly').first()).toBeVisible();
  await expect(page.getByText('Coyote').first()).toBeVisible();

  await page.goto('/#/species/mammal_coyote');
  await expect(page.getByText('Recent sightings')).toBeVisible();
});
