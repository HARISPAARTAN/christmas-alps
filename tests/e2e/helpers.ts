import { expect, type Page } from '@playwright/test';

export async function tapTab(page: Page, name: string): Promise<void> {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name }).click();
}

export async function openDay(page: Page, n: number): Promise<void> {
  await tapTab(page, 'Plan');
  await page.getByRole('button').filter({ hasText: `Day ${n} ·` }).first().click();
  await expect(page.getByText(new RegExp(`^Day ${n} · `))).toBeVisible();
}

export async function useVersion(page: Page, label: string): Promise<void> {
  await page.getByRole('button').filter({ hasText: label }).filter({ hasText: 'Use this' }).click();
}

export const toMin = (s: string | null): number => {
  const m = /(\d\d):(\d\d)/.exec(s ?? '');
  if (!m) throw new Error(`No time in "${s}"`);
  return Number(m[1]) * 60 + Number(m[2]);
};
