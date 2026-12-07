import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-031 Help link resolves', async ({ page }) => {
  test.fail(true, 'Known defect FUN-009');
  await page.goto(URL);
  const r = await page.request.get('help.html');
  expect(r.status()).toBe(200);
});
