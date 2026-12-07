import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-020 Form cleared after add', async ({ page }) => {
  test.fail(true, 'UX gap SUG-002 (form not cleared)');
  await page.goto(URL);
  await add(page,P('Clr'),'01712345678');
  await expect(page.locator('#name')).toHaveValue('');
  await expect(page.locator('#phone')).toHaveValue('');
});
