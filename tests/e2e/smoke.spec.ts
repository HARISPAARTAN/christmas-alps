import { expect, test } from '@playwright/test';
import { tapTab } from './helpers';

test('opens on the plan, and every tab works', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Christmas in the Alps' })).toBeVisible();
  for (const [name, heading] of [['Activities', 'Activities'], ['Checklist', 'Checklist'], ['More', 'More'], ['Plan', 'Christmas in the Alps']]) {
    await tapTab(page, name);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name })).toHaveAttribute('aria-current', 'page');
  }
});
