import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-002 Total updates', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#count')).toHaveText('Total: 0');
  await add(page,P('A'),'01712345671');
  await expect(page.locator('#count')).toHaveText('Total: 1');
});
