import { expect, test, type Page } from '@playwright/test';

const openDay = async (page: Page, n: number) => page.getByRole('button').filter({ hasText: `Day ${n} ·` }).click();

test('the budget versions can be picked for Days 1, 2, 4 and 5', async ({ page }) => {
  await page.goto('./');
  await openDay(page, 1);
  await page.getByRole('button').filter({ hasText: 'Gurten hill' }).click();
  await expect(page.locator('.stop-card')).toHaveCount(4);
  await page.goBack();

  await openDay(page, 2);
  await page.getByRole('button').filter({ hasText: 'Budget: the world’s steepest funicular' }).click();
  await expect(page.locator('.stop-card')).toHaveCount(5);
  await page.goBack();
  await expect(page.getByRole('button').filter({ hasText: 'Day 2 ·' })).toContainText('CHF 24 per person');

  await openDay(page, 4);
  await page.getByRole('button').filter({ hasText: 'Budget: sledging, Lauterbrunnen' }).click();
  await expect(page.locator('.stop-card')).toHaveCount(5);
  await expect(page.getByText('Sulwald sledge run above Lauterbrunnen')).toBeVisible();
  await page.goBack();

  await openDay(page, 5);
  await expect(page.getByText('Day 4 Version 4 has no options of its own, so these are the 4 options that go with Day 4 Version 1.')).toBeVisible();
  await page.getByRole('button').filter({ hasText: 'Budget: Grindelwald' }).click();
  await expect(page.locator('.stop-card')).toHaveCount(3);
  await expect(page.getByRole('link', { name: 'Open route in Google Maps' })).toHaveAttribute('href', /46\.71764%2C7\.70839/);
  await page.goBack();
  await expect(page.getByRole('button').filter({ hasText: 'Day 4 ·' })).toContainText('CHF 26 per person');
  await expect(page.getByRole('button').filter({ hasText: 'Day 5 ·' })).toContainText('CHF 30 per person');
});
