import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-030 Tab order', async ({ page }) => {
  await page.goto(URL);
  await page.focus('#name'); await page.keyboard.press('Tab');
  await expect(page.locator('#phone')).toBeFocused(); await page.keyboard.press('Tab');
  await expect(page.locator('#add')).toBeFocused();
});
