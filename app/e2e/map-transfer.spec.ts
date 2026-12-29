import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

const pa = '/#/play/world/northeast_pa';
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true });
const saved = (p: Page) => p.evaluate(() => ['long', 'world'].map(key => localStorage.getItem('living-patch-game-' + key + '-v1')));
const tree = (p: Page) => p.getByRole('region', { name: 'Tech tree' }).innerText();

async function prepare(p: Page, isSender: boolean) {
  await p.addInitScript(() => {
    // Two devices do not share the host clipboard, even during parallel tests.
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: (s: string) => sessionStorage.setItem('copy', s) } });
  });
  await p.addInitScript(sender => {
    if (sessionStorage.getItem('prepared')) return;
    sessionStorage.setItem('prepared', '1');
    const patch = (seed: string, rules = 24) => ({ game: { seed, rules, moves: [{ type: 'end' }] } });
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-preferences', '{"showDevelopment":true,"allPlaces":true}');
    if (sender) localStorage.setItem('living-patch-packs-v2', JSON.stringify({ state: { enabledPackIds: ['0-base', 'france-base'] }, version: 0 }));
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({
      'elorn/wild': patch(sender ? 'long-paris' : 'long-brest'),
      'meadow/wild': sender ? patch('long-abcde', 24) : patch('long-other'),
    }));
    localStorage.setItem('living-patch-game-world-v1', JSON.stringify(sender
      ? { freshStart: true, opened: ['backyard_wood'], 'learned:northeast_pa': ['fish'], level: 'usual' }
      : { freshStart: true, level: 'usual', played: ['elorn'] }));
  }, isSender);
  await p.goto(pa);
  await expect(button(p, 'Copy map')).toBeVisible();
}

async function copy(p: Page) {
  await p.evaluate(() => sessionStorage.removeItem('copy'));
  await button(p, 'Copy map').click();
  await expect.poll(() => p.evaluate(() => sessionStorage.getItem('copy'))).toContain('LPMap2');
  return p.evaluate(() => sessionStorage.getItem('copy')!);
}

async function preview(p: Page, code: string) {
  await button(p, 'Load a map').click();
  await p.getByLabel('Map code').fill(code);
  await button(p, 'Preview map').click();
}

test('two devices refuse incompatible maps intact, undo a transfer and continue the same save identically', async ({ browser, page }) => {
  test.setTimeout(40000);
  const other = await browser.newPage({ viewport: { width: 360, height: 740 } });
  try {
    await prepare(page, true);
    await prepare(other, false);
    const before = await saved(other);
    const code = await copy(page);
    expect(code).toContain('meadow/wild/long-abcde/24/e');
    const lessons = await tree(page);
    await page.goto('/#/play/world/france');
    await preview(other, await copy(page));
    await expect(other.getByText(/Enable its pack in Settings/)).toBeVisible();
    expect(await saved(other)).toEqual(before);

    await page.goto(pa);
    const hard = code.replace('"level":"usual"', '"level":"hard"').replace('long-abcde/24', 'long-hard-abcde/24');
    await preview(other, hard);
    await button(other, 'Replace this map').click();
    await expect(other.getByText(/Hard difficulty.*matching map/)).toBeVisible();
    expect(await saved(other)).toEqual(before);

    await preview(other, code);
    await button(other, 'Replace this map').click();
    await expect(other.getByText(/Rivers reconnected: 0 of 1/)).toBeVisible();
    expect(await tree(other)).toBe(lessons);
    await button(other, 'Restore previous map').click();
    expect(await saved(other)).toEqual(before);
    await preview(other, code);
    await button(other, 'Replace this map').click();
    expect(JSON.parse((await saved(other))[0]!)['elorn/wild']).toEqual(JSON.parse(before[0]!)['elorn/wild']);
    for (const p of [page, other]) {
      await p.goto(pa + '/meadow');
      await button(p, 'End turn').click();
      await p.goto(pa);
    }
    const next = await copy(page);
    expect(next).toContain('Meadow · turn 3');
    expect(await copy(other)).toEqual(next);
    expect(await tree(other)).toBe(await tree(page));
  } finally {
    await other.close();
  }
});
