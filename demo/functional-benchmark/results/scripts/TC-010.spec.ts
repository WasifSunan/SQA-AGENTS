import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-010 Partial search', async ({ page }) => {
  await page.goto(URL);
  await add(page,P('Karim'),'01712345671'); await add(page,P('Jamal'),'01712345672');
  await page.fill('#search','Kar');
  await expect(rows(page)).toHaveCount(1);
});
