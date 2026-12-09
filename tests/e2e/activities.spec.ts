import { expect, test } from '@playwright/test';
import { tapTab } from './helpers';

test('find a place, add it to a day, and see it planned', async ({ page }) => {
  await page.goto('./');
  await tapTab(page, 'Activities');
  await page.getByRole('searchbox').fill('Lion');
  const card = page.locator('.act-card').first();
  const name = (await card.locator('.name').textContent())!;
  await card.click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
  await page.getByRole('button', { name: 'Add to a day' }).click();
  await page.getByRole('dialog').getByRole('button').filter({ hasText: 'Day 2 · Wed 23 Dec' }).click();
  await expect(page.getByRole('status')).toContainText('Added to Day 2 at 10:00');
  await expect(page.getByText('In Day 2', { exact: true })).toBeVisible();
  await page.getByRole('status').getByRole('button', { name: 'Open Day 2' }).click();
  await expect(page.locator('.stop-card').filter({ hasText: name })).toBeVisible();
  await expect(page.getByText(/^Day 2 · Wed 23 Dec · Your own plan$/)).toBeVisible();
});

test('area chips and filters narrow the list', async ({ page }) => {
  await page.goto('./');
  await tapTab(page, 'Activities');
  const areas = page.getByRole('group', { name: 'Areas' });
  await areas.getByRole('button', { name: 'Lucerne', exact: true }).click();
  await expect(areas.getByRole('button', { name: 'Lucerne', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const count = async () => Number((await page.getByText(/^\d+ places?$/).textContent())!.split(' ')[0]);
  const all = await count();
  await page.getByRole('group', { name: 'Filters' }).getByRole('button', { name: 'Free' }).click();
  expect(await count()).toBeLessThan(all);
  await expect(page.locator('.act-card').filter({ hasText: /^.*Closed on/ })).toHaveCount(0);
});

test('add your own activity with a Maps link', async ({ page }) => {
  await page.goto('./');
  await tapTab(page, 'Activities');
  await page.getByRole('button', { name: 'Add your own' }).click();
  await page.getByRole('button', { name: 'Save activity' }).click();
  await expect(page.getByRole('alert')).toHaveText('Give it a name first.');
  await page.getByLabel('Name').fill('Fondue evening');
  await page.getByRole('group', { name: 'Area' }).getByRole('button', { name: 'Grindelwald', exact: true }).click();
  await page.getByLabel('Price per person, CHF').fill('32.50');
  const link = 'https://www.google.com/maps/place/Fondue/@46.62,8.03,15z';
  await page.getByLabel('Google Maps link').fill(link);
  await page.getByRole('button', { name: 'Save activity' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Fondue evening' })).toBeVisible();
  await expect(page.getByText('Added by you', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute('href', link);
  await expect(page.getByRole('status')).toContainText('Saved in Grindelwald');
});
