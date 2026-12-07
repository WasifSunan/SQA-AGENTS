import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-026 Export CSV downloads', async ({ page }) => {
  test.fail(true, 'Known defect FUN-007');
  await page.goto(URL);
  await add(page,P('Exp'),'01712345678');
  const dl = page.waitForEvent('download',{timeout:3000});
  await page.click('#export');
  expect((await dl).suggestedFilename()).toMatch(/\.csv$/);
});
