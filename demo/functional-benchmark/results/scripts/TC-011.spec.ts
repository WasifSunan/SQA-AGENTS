import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-011 Case-insensitive search', async ({ page }) => {
  test.fail(true, 'Known defect FUN-005');
  await page.goto(URL);
  await add(page,P('Karim'),'01712345671');
  await page.fill('#search','karim');
  await expect(rows(page)).toHaveCount(1);
});
