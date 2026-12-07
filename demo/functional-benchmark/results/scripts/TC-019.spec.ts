import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-019 Duplicate prevented', async ({ page }) => {
  test.fail(true, 'Requirement gap SUG-004 (duplicates allowed)');
  await page.goto(URL);
  await add(page,P('Dup'),'01712345678'); await add(page,P('Dup'),'01712345678');
  await expect(rows(page)).toHaveCount(1);
});
