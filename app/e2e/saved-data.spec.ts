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

test('only older games and map progress go on the first visit', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(saved => {
    if (localStorage.getItem('living-patch-life-list-v1')) return;
    localStorage.setItem('living-patch-life-list-v1', JSON.stringify(saved));
    localStorage.setItem('living-patch-records-v1', JSON.stringify({ firsts: { valley: '2026-05-02' } }));
    localStorage.setItem("living-patch-game-guide", JSON.stringify({ done: true }));
    const game = { seed: 'long-a', moves: [{ type: 'end' }], rules: 23 };
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({ meadow: { game, best: 5 }, 'meadow/wild': { game } }));
    localStorage.setItem('living-patch-game-world-v1', '{"played":["meadow"]}');
    localStorage.setItem('living-patch-game-campaign-v1', JSON.stringify({ id: 'creek_year_one', games: { meadow: game } }));
  }, LIFE_LIST);
  await page.goto('/#/life-list');
  const start = page.getByRole('link', { name: 'Start a new patch' });
  await expect(start).toBeVisible();
  await expect(page.getByText('Coyote').first()).toBeVisible();
  expect(await page.evaluate(() => {
    const read = (key: string) => JSON.parse(localStorage.getItem('living-patch-' + key)!);
    return [read('game-long-v1'), read('game-world-v1').played ?? [], read('game-campaign-v1'),
      read('life-list-v1').state.sightings.length, read('records-v1').firsts];
  })).toEqual([{ meadow: { best: 5 } }, [], {}, 2, { valley: '2026-05-02' }]);
  await start.click();
  await expect(page).toHaveURL(/#\/play$/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Build a Patch' })).toBeVisible();
  await expect(page.getByText('A fresh start for Build a Patch')).toHaveCount(0);
});
