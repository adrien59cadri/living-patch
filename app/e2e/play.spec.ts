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
  await expect(result.getByRole('img', { name: /of 3 stars/ })).toBeVisible();
  await result.getByRole('button', { name: 'Copy result' }).click();
  await expect(result.getByRole('status')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('region', { name: 'Result' })).toContainText(`best for this patch: ${best}`);
  await page.getByRole('button', { name: 'Try this patch again' }).click();
  await expect(page.getByText('Turn 1 of 10')).toBeVisible();
  await expect(page.getByText(`best ${best}`)).toBeVisible();
});

test('a refresh keeps the game in progress, in practice too', async ({ page }) => {
  await page.goto('/#/play');
  const swap = page.getByRole('button', { name: /Swap all/ });
  await swap.click();
  await swap.click();
  await page.reload();
  await expect(page.getByText('Turn 3 of 10')).toBeVisible();

  await page.getByRole('button', { name: 'Practice on a random patch' }).click();
  await swap.click();
  await page.reload();
  await expect(page.getByText('This is a practice patch.')).toBeVisible();
  await expect(page.getByText('Turn 2 of 10')).toBeVisible();
  await page.getByRole('button', { name: "Back to today's patch" }).click();
  await expect(page.getByText('Turn 3 of 10')).toBeVisible();
});

test('the rules can be opened on the Play page', async ({ page }) => {
  await page.goto('/#/play');
  const rules = page.getByText('Two things to plan for');
  await expect(rules).toBeHidden();
  await page.getByText('How to play').click();
  await expect(rules).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the score and the choices stay on screen, and a choice shows its links', async ({ page }) => {
    await page.goto('/#/play');
    const add = page.getByRole('button', { name: /^Add .* points?$/ }).first();
    const name = (await add.getAttribute('aria-label'))!.match(/^Add (.*) for/)![1];
    await expect(page.getByText('Turn 1 of 10')).toBeInViewport();
    await expect(add).toBeInViewport();
    await add.click();
    await expect(page.getByText('Turn 2 of 10')).toBeInViewport();

    const added = page.getByRole('region', { name: 'Your patch' }).getByRole('button', { name });
    await expect(added).toBeVisible();
    await added.click();
    await expect(added).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});

test('a species can be read about before adding it, without using a turn', async ({ page }) => {
  await page.goto('/#/play');
  const card = page.getByRole('region', { name: 'Choose one' }).getByRole('listitem').filter({ has: page.getByRole('button', { name: /^Add / }) }).first();
  const name = (await card.getByRole('button', { name: /^Add / }).getAttribute('aria-label'))!.match(/^Add (.*) for/)![1];

  await card.getByText('Read about it').click();
  const sheet = page.getByRole('dialog', { name: `About ${name}` });
  await expect(sheet.getByRole('heading', { name })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(page.getByText('Turn 1 of 10')).toBeVisible();

  await card.getByText('Read about it').click();
  await sheet.getByRole('button', { name: /^Add to patch/ }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText('Turn 2 of 10')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Your patch' }).getByRole('button', { name })).toBeVisible();
});
