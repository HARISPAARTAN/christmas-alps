import { expect, test } from '@playwright/test';

test('shows the trip header and five unplanned days', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByText('22–26 December 2026 · 7 people · 1 car')).toBeVisible();
  await expect(page.getByText('Tickets per person so far')).toBeVisible();
  await expect(page.getByText('CHF 0', { exact: true })).toBeVisible();
  await expect(page.getByText('No clashes')).toBeVisible();
  for (const n of [1, 2, 3, 4, 5]) {
    await expect(page.getByRole('button').filter({ hasText: `Day ${n} · Not planned yet` })).toBeVisible();
  }
  await expect(page.getByRole('button').filter({ hasText: 'Farm → the Alps → Basel' })).toContainText('4 ready-made versions to start from');
});

test('a day card opens its day', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button').filter({ hasText: 'Day 3 ·' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Day 3|Farm ⇄ Chamonix/ })).toBeVisible();
});
