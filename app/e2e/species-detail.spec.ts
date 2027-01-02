import { test, expect } from './fixtures';

const MONARCH_URL = '/#/species/insect_monarch-butterfly';
const MONARCH_PLANTS_URL = '/#/species/insect_monarch-butterfly/neighbors/plants';

test.describe('Species detail page — Monarch Butterfly', () => {
  test('renders name block and keystone badge', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await expect(page.getByRole('heading', { name: 'Monarch Butterfly' })).toBeVisible();
    await expect(page.getByRole('link', { name: '🤝 Mutualist', exact: true })).toBeVisible();
  });

  test('latin name hidden by default, revealed on toggle', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await expect(page.getByText('Danaus plexippus', { exact: true })).not.toBeVisible();
    await page.getByText('+ Scientific name').click();
    await expect(page.getByText('Danaus plexippus', { exact: true })).toBeVisible();
  });

  test('tags row shows form and active_months chip', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await expect(page.getByText('Butterfly', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('May-Oct', { exact: true }).first()).toBeVisible();
  });

  test('functional description is visible', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await expect(page.getByText(/Orange and black butterfly/)).toBeVisible();
  });

  test('life stages section shows all four stages', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await expect(page.getByText('Egg', { exact: true })).toBeVisible();
    await expect(page.getByText('Caterpillar', { exact: true })).toBeVisible();
    await expect(page.getByText('Chrysalis', { exact: true })).toBeVisible();
    await expect(page.getByText('Adult', { exact: true })).toBeVisible();
  });

  test('key relationships section shows obligate milkweed', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await expect(page.getByText(/Common Milkweed/)).toBeVisible();
    // The herbivory section starts open, with the three milkweeds in one group
    const groupButton = page.getByRole('button', { name: /insect_monarch-butterfly group/ }).first();
    await expect(groupButton).toContainText('Milkweeds · 3 in dataset');
    await expect(groupButton).toContainText('Critical');
    await expect(page.getByRole('link', { name: /Danaus plexippus, Animal Diversity Web/ }).first()).toHaveAttribute(
      'href', /^https:\/\/animaldiversity\.org\//,
    );
  });

  test('going from one species to the next replaces the relationships', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await page.getByRole('link', { name: /^Goldenrod/ }).first().click();
    await expect(page.getByRole('heading', { name: 'Goldenrod', level: 1 })).toBeVisible();
    await expect(page.getByText('Relationships', { exact: true })).toHaveCount(1);
    await expect(page.getByText('What if it disappeared?')).toHaveCount(1);
  });

  test('habitat neighbors section shows plants category', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await expect(page.getByRole('link', { name: /Plants \(\d+\)/ })).toBeVisible();
  });

  test('Log Sighting button is present and enabled', async ({ page }) => {
    await page.goto(MONARCH_URL);
    const btn = page.getByRole('button', { name: /log sighting/i });
    await expect(btn).toBeVisible();
    await expect(btn).toBeEnabled();
  });
});

test.describe('Neighbor drill-down', () => {
  test('clicking Plants tile navigates to NeighborListView', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await page.getByRole('link', { name: /Plants/ }).first().click();
    await expect(
      page.getByRole('heading', { name: /plants connected to monarch butterfly/i })
    ).toBeVisible();
    await expect(page.getByText('Common Milkweed')).toBeVisible();
  });

  test('back link returns to species card', async ({ page }) => {
    await page.goto(MONARCH_PLANTS_URL);
    await page.getByRole('link', { name: /← monarch butterfly/i }).click();
    await expect(
      page.getByRole('heading', { name: 'Monarch Butterfly' })
    ).toBeVisible();
  });

  test('symbiosis type badge visible in neighbor list', async ({ page }) => {
    await page.goto(MONARCH_PLANTS_URL);
    await expect(page.getByText('Herbivory').first()).toBeVisible();
  });
});

test.describe('Edge cases', () => {
  test('shows Species not found for invalid species id', async ({ page }) => {
    await page.goto('/#/species/nonexistent-species-xyz');
    await expect(page.getByText('Species not found.')).toBeVisible();
  });

  test('shows Category not found for invalid neighbor category', async ({ page }) => {
    await page.goto('/#/species/insect_monarch-butterfly/neighbors/invalid-cat');
    await expect(page.getByText('Category not found.')).toBeVisible();
  });
});

test.describe('Image credit line', () => {
  test('shows photo credit with author under the hero image', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('link', { name: /Inzilbeth on Wikimedia Commons/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'CC BY-SA 4.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by-sa/4.0');
  });

  test('Wikimedia Commons link in credit line points to correct page', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await page.waitForLoadState('networkidle');
    const photoLink = page.getByRole('link', { name: /Wikimedia Commons/ });
    await expect(photoLink).toBeVisible();
    await expect(photoLink).toHaveAttribute('href', 'https://commons.wikimedia.org/wiki/File:Danaus_plexippus_001.jpg');
  });

  test('Wikimedia Commons link opens in a new tab', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await page.waitForLoadState('networkidle');
    const photoLink = page.getByRole('link', { name: /Wikimedia Commons/ });
    await expect(photoLink).toHaveAttribute('target', '_blank');
  });
});

test.describe('Clickable tags — navigate to filtered list', () => {
  test('form tag on detail page is a link', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await page.waitForLoadState('networkidle');

    // The form tag "Butterfly" should be wrapped in an <a> link
    const formLink = page.getByRole('link').filter({ hasText: 'Butterfly' }).first();
    await expect(formLink).toBeVisible();
    await expect(formLink).toHaveAttribute('href', /form=butterfly/);
  });

  test('clicking form tag navigates to filtered list', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await page.waitForLoadState('networkidle');

    const formLink = page.getByRole('link').filter({ hasText: 'Butterfly' }).first();
    await formLink.click();
    await page.waitForLoadState('networkidle');

    // Should now be on the list page with Monarch visible
    await expect(page.getByText('Monarch Butterfly', { exact: true })).toBeVisible();
    // Non-butterfly species should be filtered out
    await expect(page.getByText('Pileated Woodpecker', { exact: true })).not.toBeVisible();
  });

  test('clicking habitat tag navigates to filtered list', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await page.waitForLoadState('networkidle');

    // Find a habitat tag link in the tags row (first habitat tag)
    const habitatLinks = page.getByRole('link').filter({ hasText: /Meadow|Field|Garden|Forest/ });
    const firstHabitatLink = habitatLinks.first();
    await expect(firstHabitatLink).toBeVisible();

    await firstHabitatLink.click();
    await page.waitForLoadState('networkidle');

    // Should be on the list page, count reduced from 67
    await expect(page.getByText('82 species', { exact: true })).not.toBeVisible();
  });

  test('keystone badge on detail page is a link', async ({ page }) => {
    await page.goto(MONARCH_URL);
    await page.waitForLoadState('networkidle');

    // Keystone badge should be wrapped in a link
    const keystoneLink = page.getByRole('link').filter({ hasText: /Mutualist/ }).first();
    await expect(keystoneLink).toBeVisible();
    await expect(keystoneLink).toHaveAttribute('href', /keystone_type=/);
  });
});
