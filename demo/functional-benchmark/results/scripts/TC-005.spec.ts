import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-005 Empty phone rejected', async ({ page }) => {
  await page.goto(URL);
  await add(page,P('NoPhone'),'');
  await expect(page.locator('#msg')).not.toHaveText('');
  await expect(rows(page)).toHaveCount(0);
});
