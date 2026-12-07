import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-015 HTML in name rendered as text', async ({ page }) => {
  test.fail(true, 'Known defect FUN-003');
  await page.goto(URL);
  let dialog=false; page.on('dialog',d=>{dialog=true; d.dismiss();});
  await add(page,P('<img src=x onerror=alert(1)>'),'01712345678');
  await expect(page.locator('#rows img')).toHaveCount(0);
  expect(dialog).toBe(false);
});
