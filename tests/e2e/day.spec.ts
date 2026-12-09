import { expect, test } from '@playwright/test';
import { openDay, toMin, useVersion } from './helpers';

test('copy a version in, edit a stop, and keep it after a reload', async ({ page }) => {
  await page.goto('./');
  await openDay(page, 2);
  await expect(page.getByRole('heading', { level: 2, name: 'Start from a ready-made version' })).toBeVisible();
  await useVersion(page, 'Version 1');
  await expect(page.getByText(/^Day 2 · Wed 23 Dec · Version 1$/)).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Day 2 now uses Version 1');

  const route = page.getByRole('link', { name: /Open route in Google Maps|Route part 1 of/ }).first();
  await expect(route).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&travelmode=driving&origin=47.08314%2C7.75149&destination=47.08314%2C7.75149/);

  const leaveBefore = toMin(await page.getByText(/^Leave \d\d:\d\d$/).textContent());
  await page.locator('.stop-card').first().click();
  await page.getByRole('button', { name: '15 minutes earlier' }).click();
  await expect(page.getByText(/^Day 2 · Wed 23 Dec · Version 1, edited$/)).toBeVisible();
  expect(toMin(await page.getByText(/^Leave \d\d:\d\d$/).textContent())).toBe(leaveBefore - 15);

  await page.getByLabel('Day notes').fill('Park at the valley station');
  await page.waitForFunction(async () => {
    const db: IDBDatabase = await new Promise((resolve, reject) => {
      const req = indexedDB.open('keyval-store');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const value: unknown = await new Promise((resolve, reject) => {
      const req = db.transaction('keyval', 'readonly').objectStore('keyval').get('christmas-alps-state');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return JSON.stringify(value)?.includes('Park at the valley station') ?? false;
  });
  await page.reload();
  await expect(page.getByRole('button').filter({ hasText: 'Day 2 · Version 1, edited' })).toBeVisible();
  await openDay(page, 2);
  await expect(page.getByLabel('Day notes')).toHaveValue('Park at the valley station');
});

test('Day 5 offers the options that go with the Day 4 version', async ({ page }) => {
  await page.goto('./');
  await openDay(page, 4);
  await useVersion(page, 'Version 2');
  await openDay(page, 5);
  await expect(page.getByText('These 3 options go with Day 4 Version 2.')).toBeVisible();
  await expect(page.getByRole('button').filter({ hasText: 'Use this' })).toHaveCount(3);
  await expect(page.getByRole('button').filter({ hasText: 'Option 1' })).toBeVisible();
});

test('the Versions sheet switches version, and back closes things', async ({ page }) => {
  await page.goto('./');
  await openDay(page, 3);
  await useVersion(page, 'Version 1');
  await page.getByRole('button', { name: 'Versions' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Versions' }).click();
  await page.getByRole('dialog').getByRole('button').filter({ hasText: 'Version 2 ·' }).click();
  await expect(page.getByText(/^Day 3 · Thu 24 Dec · Version 2$/)).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Christmas in the Alps' })).toBeVisible();
});

test('removing every stop empties the day', async ({ page }) => {
  await page.goto('./');
  await openDay(page, 1);
  await useVersion(page, 'Version 3');
  while (await page.locator('.stop-card').count()) {
    await page.locator('.stop-card').first().click();
    await page.getByRole('button', { name: 'Remove' }).click();
  }
  await expect(page.getByText(/^Day 1 · Tue 22 Dec · Not planned yet$/)).toBeVisible();
});

test('stop controls name their stop, and Undo restores an edited day after a version switch', async ({ page }) => {
  await page.goto('./');
  await openDay(page, 3);
  await useVersion(page, 'Version 1');
  const cards = page.locator('.stop-card');
  const before = await cards.count();
  const removedName = (await cards.first().locator('.stop-name').textContent()) ?? '';
  await cards.first().click();
  await expect(page.getByRole('button', { name: /^Remove .+/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Move .+ down$/ })).toBeVisible();
  await page.getByRole('button', { name: /^Remove .+/ }).click();
  await expect(cards).toHaveCount(before - 1);

  await page.getByRole('button', { name: 'Versions' }).click();
  await page.getByRole('dialog').getByRole('button').filter({ hasText: 'Version 2 ·' }).click();
  await expect(page.getByText(/^Day 3 · Thu 24 Dec · Version 2$/)).toBeVisible();

  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('status')).toContainText('Day 3 is back as it was');
  await expect(page.getByRole('status').getByRole('button', { name: 'Undo' })).toHaveCount(0);
  await expect(cards).toHaveCount(before - 1);
  await expect(page.locator('.stop-name').filter({ hasText: removedName })).toHaveCount(0);
  await expect(page.getByText(/^Day 3 · Thu 24 Dec · Version 1, edited$/)).toBeVisible();
});
