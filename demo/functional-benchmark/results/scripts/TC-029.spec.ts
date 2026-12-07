import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-029 Non-BD prefix phone rejected', async ({ page }) => {
  test.fail(true, 'Known defect FUN-008');
  await page.goto(URL);
  await add(page,P('Pref'),'99999999999');
  await expect(rows(page)).toHaveCount(0);
});
