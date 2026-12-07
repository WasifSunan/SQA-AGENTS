import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-032 Privacy link goes to a privacy page', async ({ page }) => {
  test.fail(true, 'Known defect FUN-010');
  await page.goto(URL);
  await page.click('footer >> text=Privacy');
  expect(page.url()).not.toMatch(/#$/);
});
