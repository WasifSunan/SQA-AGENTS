import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-022 Enter submits', async ({ page }) => {
  await page.goto(URL);
  await page.fill('#name',P('Enter')); await page.fill('#phone','01712345678'); await page.press('#phone','Enter');
  await expect(rows(page)).toHaveCount(1);
});
