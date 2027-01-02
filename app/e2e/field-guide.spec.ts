import { test, expect } from './fixtures';

for (const [width, height] of [[360, 640], [360, 740], [412, 915], [1366, 768]]) {
  test(`the field guide connects Learn to each topic at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/#/learn');
    await page.getByRole('link', { name: 'Field guide', exact: true }).click();
    const index = page.getByRole('main').getByRole('list');
    await expect(index.getByRole('link')).toHaveCount(6);
    const capture = async (name: string) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      if (process.env.GUIDE_PICTURES && (name === 'index' || name === 'ponds')) {
        await page.screenshot({ path: `../docs/screenshots/task-203-${name}-${width}x${height}.png` });
      }
    };
    await capture('index');
    for (const title of ['Water', 'Creeks and banks', 'Meadows', 'Ponds', 'Deer and invasive plants', 'Food and shelter']) {
      await index.getByRole('link', { name: new RegExp('^' + title) }).click();
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
      if (title !== 'Food and shelter') await expect(page.locator('main a[target="_blank"]').first()).toBeVisible();
      await capture(title.toLowerCase());
      await page.getByRole('link', { name: 'Field guide', exact: true }).click();
    }
  });
}
