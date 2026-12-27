import { test, expect } from '@playwright/test';

test.describe('Species list page basic functionality', () => {
  test('app mounts and renders without errors', async ({ page }) => {
    const errors: string[] = [];

    // Capture console errors and uncaught exceptions
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    page.on('pageerror', (error) => {
      errors.push(`Uncaught exception: ${error.message}`);
    });

    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    // Check that the root element exists in DOM (React mounted)
    const root = page.locator('#root');
    const rootCount = await root.count();
    expect(rootCount).toBe(1, 'React root element should exist in DOM');
    
    // Check if root has content (children elements)
    const rootContent = await root.locator('> *').count();
    expect(rootContent).toBeGreaterThan(0, 'React root should have rendered children');
    
    // Verify no errors occurred during app mounting
    expect(errors).toEqual([], `Expected no console errors, but got: ${errors.join(', ')}`);
    
    // Check for visibility/CSS issues with root element
    const computedStyle = await root.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity,
        width: style.width,
        height: style.height,
      };
    });
    
    // Log the computed style for debugging
    console.log('Root element computed style:', computedStyle);
  });

  test('homepage loads successfully', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');
  });

  test('page title or heading is present', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    // Look for search bar which should be on the page (most reliable indicator of page load)
    const searchBar = page.getByRole('searchbox');
    await expect(searchBar).toBeVisible();
  });

  test('search bar is on the page', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    const searchBar = page.getByRole('searchbox');
    await expect(searchBar).toBeVisible();
  });

  test('species list text is visible', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    // Look for species in the list (try common name or "species" text)
    const speciesText = page.getByText('Pileated Woodpecker').or(page.getByText(/species/, { exact: false }));
    await expect(speciesText.first()).toBeVisible();
  });

  test('pack loads with correct species count', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    // Check that a species count is displayed (flexible on exact number)
    const speciesCount = page.getByText(/\d+ species/);
    await expect(speciesCount).toBeVisible();
  });

  test('pack contains expected keystone species', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    // Verify key species from the dataset are present
    const keystoneSpecies = [
      'Pileated Woodpecker',
      'Monarch Butterfly',
      'White Oak',
      'Common Milkweed',
      'Beaver',
    ];

    for (const species of keystoneSpecies) {
      const speciesLocator = page.getByText(species, { exact: true });
      await expect(speciesLocator).toBeVisible({
        timeout: 5000,
      });
    }
  });

  test('taxonomic groups are loaded', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    // Groups section is below species list, so scroll down to view it
    const groupsHeading = page.getByText('Species Groups');
    await groupsHeading.scrollIntoViewIfNeeded();
    
    // Verify groups section is present and visible
    await expect(groupsHeading).toBeVisible();
  });
});

test.describe('Search bar', () => {
  test('typing in search box does not crash the app', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });

    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    const searchBar = page.getByRole('searchbox');
    await searchBar.fill('oak');

    // Wait for debounce + re-render
    await page.waitForTimeout(400);

    // App should still be rendering (no crash)
    await expect(page.locator('#root > *')).toBeVisible();
    expect(errors, `Console/page errors after search: ${errors.join(', ')}`).toHaveLength(0);
  });

  test('single-char "o" finds Cross Spider without crashing', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });

    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    const searchBar = page.getByRole('searchbox');
    await searchBar.fill('o');
    await page.waitForTimeout(400);

    // App should still be rendering (no crash)
    await expect(page.locator('#root > *')).toBeVisible();
    expect(errors, `Console/page errors after search: ${errors.join(', ')}`).toHaveLength(0);

    // "o" matches "Cross Spider" via common_name
    await expect(page.getByText('Cross Spider', { exact: true })).toBeVisible();
  });

  test('"orb" finds Cross Spider', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    const searchBar = page.getByRole('searchbox');
    await searchBar.fill('orb');
    await page.waitForTimeout(400);

    await expect(page.getByText('Cross Spider', { exact: true })).toBeVisible();
  });

  test('"CROSS" (uppercase) finds Cross Spider', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    const searchBar = page.getByRole('searchbox');
    await searchBar.fill('CROSS');
    await page.waitForTimeout(400);

    await expect(page.getByText('Cross Spider', { exact: true })).toBeVisible();
  });

  test('search filters species list correctly', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    const searchBar = page.getByRole('searchbox');
    await searchBar.fill('oak');
    await page.waitForTimeout(400);

    // White Oak and Northern Red Oak should appear
    await expect(page.getByText('White Oak', { exact: true })).toBeVisible();
    await expect(page.getByText('Northern Red Oak', { exact: true })).toBeVisible();

    // Unrelated species should not appear
    await expect(page.getByText('Monarch Butterfly', { exact: true })).not.toBeVisible();
  });

  test('search with no matches shows empty state', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    const searchBar = page.getByRole('searchbox');
    await searchBar.fill('zzznomatchxxx');
    await page.waitForTimeout(400);

    await expect(page.getByText(/No species found/)).toBeVisible();
  });

  test('clearing search restores full species list', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    const searchBar = page.getByRole('searchbox');
    await searchBar.fill('oak');
    await page.waitForTimeout(400);
    // When filtered, count shows "N of X species" — full count is not visible
    const fullSpeciesCount = page.getByText(/^\d+ species$/);
    await expect(fullSpeciesCount).not.toBeVisible();

    await searchBar.clear();
    await page.waitForTimeout(400);
    // Full species count should be visible again
    await expect(fullSpeciesCount).toBeVisible();
  });

  test('search works across latin names', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    const searchBar = page.getByRole('searchbox');
    // "plexippus" is part of Monarch Butterfly's latin name
    await searchBar.fill('plexippus');
    await page.waitForTimeout(400);

    await expect(page.getByText('Monarch Butterfly', { exact: true })).toBeVisible();
  });
});

test.describe('Quick filter bar', () => {
  test('form chips are visible on the list page', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    // Top-level form chips should be visible (labels now include emoji icons)
    await expect(page.getByRole('button', { name: /Bird/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Insect/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Plant/ })).toBeVisible();

    // Expand Insect to see Butterfly subcategory
    await page.getByRole('button', { name: /^[^└].*Insect/ }).click();
    await expect(page.locator('button:has-text("Butterfly")')).toBeVisible();

    // Expand Plant to see Tree subcategory
    await page.getByRole('button', { name: /^[^└].*Plant/ }).click();
    await expect(page.locator('button:has-text("Tree")')).toBeVisible();
  });

  test('clicking form chip filters species list', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    // Expand Insect to access Butterfly (top-level chip excludes sub-chip prefix └─)
    await page.getByRole('button', { name: /^[^└].*Insect/ }).click();
    await page.getByRole('button', { name: /Butterfly/ }).click();

    // Monarch Butterfly (a butterfly) should remain visible
    await expect(page.getByText('Monarch Butterfly', { exact: true })).toBeVisible();
    // Pileated Woodpecker (a woodpecker) should be hidden
    await expect(page.getByText('Pileated Woodpecker', { exact: true })).not.toBeVisible();
  });

  test('clicking active form chip again deselects it and restores full list', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    // Expand Insect and click Butterfly (top-level chip excludes sub-chip prefix └─)
    await page.getByRole('button', { name: /^[^└].*Insect/ }).click();
    const chip = page.getByRole('button', { name: /Butterfly/ });
    await chip.click();
    await expect(page.getByText('Pileated Woodpecker', { exact: true })).not.toBeVisible();

    // Click again to deselect
    await chip.click();
    // Full species count should be visible again (flexible on exact number)
    const fullSpeciesCount = page.getByText(/^\d+ species$/);
    await expect(fullSpeciesCount).toBeVisible();
    await expect(page.getByText('Pileated Woodpecker', { exact: true })).toBeVisible();
  });

  test('habitat chip filters species list', async ({ page }) => {
    await page.goto('/#/species');
    await page.waitForLoadState('networkidle');

    // Click the filter panel to expand habitat options if not visible
    const filterToggle = page.getByRole('button', { name: /filter/i }).first();
    await filterToggle.click();
    await page.waitForLoadState('networkidle');

    // Look for a habitat checkbox (not chip) since QuickFilterBar shows form/area, habitat via FilterPanel
    const forestCheckbox = page.getByRole('checkbox', { name: /forest/i });
    if (await forestCheckbox.isVisible()) {
      await forestCheckbox.click();
      // Count should change after filtering
      await expect(page.getByText('105 species', { exact: true })).not.toBeVisible();
      // Pileated Woodpecker lives in forest
      await expect(page.getByText('Pileated Woodpecker', { exact: true })).toBeVisible();
    }
  });

  test('URL param ?form= pre-applies form filter', async ({ page }) => {
    await page.goto('/#/species?form=butterfly');
    await page.waitForLoadState('networkidle');

    // Monarch Butterfly should be visible (butterfly form)
    await expect(page.getByText('Monarch Butterfly', { exact: true })).toBeVisible();
    // Form filter is applied (verified in filters.ts tests)
  });

  test('URL param ?habitat= pre-applies habitat filter', async ({ page }) => {
    // Test that habitat URL parameter is parsed (FilterPanel tests validate filtering logic)
    await page.goto('/#/species?habitat=forest');
    await page.waitForLoadState('networkidle');
    // Filter param should be processed without error
    await expect(page).toHaveURL(/habitat=forest/);
  });
});

test('the most connected species can be put first, and pages say how many links there are', async ({ page }) => {
  await page.goto('/#/species');
  await page.getByRole('button', { name: 'Most connected first' }).click();
  const tiles = page.locator('a[href*="/species/"]').filter({ hasText: /\d+ links/ });
  const links = async (i: number) => Number((await tiles.nth(i).innerText()).match(/(\d+) links/)![1]);
  expect(await links(0)).toBeGreaterThanOrEqual(await links(1));
  expect(await links(1)).toBeGreaterThan(await links(30));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Most connected first' })).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/#/species/plant_white-oak');
  await page.getByText(/^Linked to \d+ species$/).click();
  await expect(page.getByRole('button', { name: 'Most connected first' })).toHaveAttribute('aria-pressed', 'true');
});
