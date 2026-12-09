import { expect, test } from '@playwright/test';
import { openDay, tapTab, useVersion } from './helpers';

const PICKS = [[1, 'Version 1'], [2, 'Version 1'], [3, 'Version 1'], [4, 'Version 1'], [5, 'Option 1']] as const;

test('plan the whole trip from ready-made versions', async ({ page }) => {
  await page.goto('./');
  for (const [n, label] of PICKS) {
    await openDay(page, n);
    await useVersion(page, label);
    await expect(page.getByRole('link', { name: /Open route in Google Maps|Route part 1 of/ }).first()).toBeVisible();
  }
  await tapTab(page, 'Plan');
  for (const [n, label] of PICKS) {
    await expect(page.getByRole('button').filter({ hasText: `Day ${n} · ${label}` })).toBeVisible();
  }
  const total = Number((await page.locator('.total-box b').textContent())!.replace(/[^\d]/g, ''));
  expect(total).toBeGreaterThan(100);
  const cards = await page.locator('.day-card').allTextContents();
  const sum = cards.reduce((x, t) => x + Number(/CHF ([\d,]+) per person/.exec(t)![1].replace(/,/g, '')), 0);
  expect(Math.abs(sum - total)).toBeLessThanOrEqual(5);

  await page.reload();
  await expect(page.getByRole('button').filter({ hasText: 'Day 5 · Option 1' })).toBeVisible();
});

test('every button on the main screens has a name', async ({ page }) => {
  await page.goto('./');
  for (const tab of ['Plan', 'Activities', 'Checklist', 'More']) {
    await tapTab(page, tab);
    for (const b of await page.getByRole('button').all()) {
      const name = ((await b.textContent()) ?? '').trim() || (await b.getAttribute('aria-label')) || '';
      expect(name, `a button on ${tab}`).not.toBe('');
    }
  }
});
