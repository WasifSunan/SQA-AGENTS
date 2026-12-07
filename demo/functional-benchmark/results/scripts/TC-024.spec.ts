import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-024 Error clears after fix', async ({ page }) => {
  await page.goto(URL);
  await add(page,'','01712345678'); await expect(page.locator('#msg')).toHaveText('Name is required');
  await add(page,P('Fix'),'01712345678'); await expect(page.locator('#msg')).toHaveText('');
});
