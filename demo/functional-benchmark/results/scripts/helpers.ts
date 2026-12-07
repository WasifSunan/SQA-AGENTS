import { Page, expect } from '@playwright/test';
export const URL = process.env.QA_URL ?? 'http://localhost:8765/index.html';
export const RUN = process.env.QA_RUN_ID ?? 'local';
export const P = (s: string) => `QA_FT_${RUN}_${s}`;
export async function add(page: Page, name: string, phone: string) {
  await page.fill('#name', name); await page.fill('#phone', phone); await page.click('#add');
  await page.waitForTimeout(450); // app pushes row after 300 ms setTimeout
}
export const rows = (page: Page) => page.locator('#rows tr');
export { expect };
