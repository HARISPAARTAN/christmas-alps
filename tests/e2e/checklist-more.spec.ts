import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { openDay, tapTab, useVersion } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'canShare', { value: undefined, configurable: true });
  });
});

test('tick and add checklist items, kept after a reload', async ({ page }) => {
  await page.goto('./');
  await tapTab(page, 'Checklist');
  await expect(page.getByText('0 of 17 done')).toBeVisible();
  await page.getByRole('checkbox').first().check();
  await expect(page.getByText('1 of 17 done')).toBeVisible();
  await page.getByLabel('New task').fill('Buy snow chains');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByText('1 of 18 done')).toBeVisible();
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
    return JSON.stringify(value)?.includes('Buy snow chains') ?? false;
  });
  await page.reload();
  await tapTab(page, 'Checklist');
  await expect(page.getByText('1 of 18 done')).toBeVisible();
  await expect(page.getByText('Buy snow chains')).toBeVisible();
});

test('euro rate and the farm address change the app', async ({ page }) => {
  await page.goto('./');
  await tapTab(page, 'More');
  await page.getByRole('button', { name: 'Higher rate' }).click();
  await expect(page.getByText('€1 = CHF 0.95')).toBeVisible();
  await page.getByLabel('Farm address').fill('Example Lane 1, 3463 Häusernmoos');
  await openDay(page, 2);
  await useVersion(page, 'Version 1');
  await expect(page.getByRole('link', { name: /Open route in Google Maps|Route part 1 of/ }).first())
    .toHaveAttribute('href', /origin=Example%20Lane%201%2C%203463%20H%C3%A4usernmoos/);
});

test('back up, restore, and refuse a bad file', async ({ page }, info) => {
  await page.goto('./');
  await tapTab(page, 'More');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Back up' }).click()]);
  expect(dl.suggestedFilename()).toBe('trip-backup.json');
  const saved = info.outputPath('trip-backup.json');
  await dl.saveAs(saved);
  expect(JSON.parse(readFileSync(saved, 'utf8'))).toMatchObject({ app: 'christmas-alps', schema: 1 });

  await page.getByRole('button', { name: 'Higher rate' }).click();
  await expect(page.getByText('€1 = CHF 0.95')).toBeVisible();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Restore' }).click()]);
  await chooser.setFiles(saved);
  await expect(page.getByRole('status')).toContainText('Backup restored');
  await expect(page.getByText('€1 = CHF 0.94')).toBeVisible();

  const bad = info.outputPath('bad.json');
  writeFileSync(bad, '{"app":"other"}');
  const [chooser2] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Restore' }).click()]);
  await chooser2.setFiles(bad);
  await expect(page.getByRole('status')).toContainText('Nothing changed. This file isn’t a Christmas Alps backup.');
  await expect(page.getByText('€1 = CHF 0.94')).toBeVisible();
});

test('Undo puts back the plan from before a restore', async ({ page }, info) => {
  await page.goto('./');
  await tapTab(page, 'More');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Back up' }).click()]);
  const saved = info.outputPath('undo-backup.json');
  await dl.saveAs(saved);
  await page.getByRole('button', { name: 'Higher rate' }).click();
  await expect(page.getByText('€1 = CHF 0.95')).toBeVisible();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Restore' }).click()]);
  await chooser.setFiles(saved);
  await expect(page.getByRole('status')).toContainText('Backup restored');
  await expect(page.getByText('€1 = CHF 0.94')).toBeVisible();
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText('€1 = CHF 0.95')).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Your plan is back as it was');
});

test('exports the trip for My Maps', async ({ page }, info) => {
  await page.goto('./');
  await openDay(page, 1);
  await useVersion(page, 'Version 1');
  await tapTab(page, 'More');
  await page.getByRole('button', { name: 'Export whole trip for My Maps' }).click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download christmas-alps.kml' }).click()]);
  expect(dl.suggestedFilename()).toBe('christmas-alps.kml');
  const file = info.outputPath('trip.kml');
  await dl.saveAs(file);
  const kml = readFileSync(file, 'utf8');
  expect(kml.match(/<Folder>/g)).toHaveLength(5);
  expect(kml).toContain('<Folder><name>Day 1 · Tue 22 Dec · Basel → the farm</name><Placemark>');
});
