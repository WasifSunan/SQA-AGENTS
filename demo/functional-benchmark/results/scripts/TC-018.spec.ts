import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-018 Double click creates one record', async ({ page }) => {
  test.fail(true, 'Known defect FUN-006');
  await page.goto(URL);
  await page.fill('#name',P('Dbl')); await page.fill('#phone','01712345678');
  await page.click('#add'); await page.click('#add'); await page.waitForTimeout(500);
  await expect(rows(page)).toHaveCount(1);
});
