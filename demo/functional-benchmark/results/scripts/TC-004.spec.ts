import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-004 Whitespace-only name rejected', async ({ page }) => {
  test.fail(true, 'Known defect FUN-001');
  await page.goto(URL);
  await add(page,'   ','01712345678');
  await expect(rows(page)).toHaveCount(0);
});
