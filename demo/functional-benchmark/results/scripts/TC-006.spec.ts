import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-006 10-digit phone rejected', async ({ page }) => {
  test.fail(true, 'Known defect FUN-002');
  await page.goto(URL);
  await add(page,P('Ten'),'0171234567');
  await expect(page.locator('#msg')).not.toHaveText('');
  await expect(rows(page)).toHaveCount(0);
});
