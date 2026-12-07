import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-021 Name trimmed', async ({ page }) => {
  test.fail(true, 'Validation gap SUG-003 (no trim)');
  await page.goto(URL);
  await add(page,'  '+P('Trim')+'  ','01712345678');
  expect(await page.locator('#rows td').first().textContent()).toBe(P('Trim'));
});
