import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-003 Empty name rejected', async ({ page }) => {
  await page.goto(URL);
  await add(page,'','01712345678');
  await expect(page.locator('#msg')).toHaveText('Name is required');
  await expect(rows(page)).toHaveCount(0);
});
