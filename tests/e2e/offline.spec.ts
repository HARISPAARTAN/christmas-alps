import { expect, test } from '@playwright/test';
import { tapTab } from './helpers';

test('installs as an app and works offline', async ({ page, context }) => {
  await page.goto('./');
  const manifest = await (await page.request.get('manifest.webmanifest')).json();
  expect(manifest).toMatchObject({ name: 'Christmas in the Alps', display: 'standalone', start_url: '.' });
  expect(manifest.icons.map((i: { purpose?: string }) => i.purpose ?? 'any')).toContain('maskable');

  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Christmas in the Alps' })).toBeVisible();
  expect(await page.evaluate(async () => (await document.fonts.load('600 16px Outfit')).length)).toBeGreaterThan(0);
  await tapTab(page, 'Activities');
  const img = page.locator('.act-card img').first();
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
});
