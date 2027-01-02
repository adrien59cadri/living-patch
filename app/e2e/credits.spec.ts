import { test, expect } from './fixtures';

test('Credits can be reached from Settings and Learn at both phone heights', async ({ page }) => {
  for (const [path, height] of [['settings', 640], ['learn', 740]] as const) {
    await page.setViewportSize({ width: 360, height });
    await page.goto('/#/' + path);
    await page.getByRole('link', { name: 'Credits', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Credits', level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'CC0 1.0' })).toHaveAttribute('href', 'https://creativecommons.org/publicdomain/zero/1.0/');
    if (process.env.CREDIT_PICTURES) await page.screenshot({ path: '../docs/screenshots/task-73-credits-360x' + height + '.png', fullPage: true });
    const details = page.getByText('Shapes and contributors').first();
    await details.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('link', { name: 'ant', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  }
});
