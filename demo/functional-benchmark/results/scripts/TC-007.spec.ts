import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-007 12-digit phone rejected', async ({ page }) => {
  await page.goto(URL);
  await add(page,P('Twelve'),'017123456789');
  await expect(page.locator('#msg')).toHaveText('Invalid phone');
  await expect(rows(page)).toHaveCount(0);
});
