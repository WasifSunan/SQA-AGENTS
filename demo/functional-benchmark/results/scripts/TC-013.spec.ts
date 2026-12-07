import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-013 Clearing search restores list', async ({ page }) => {
  await page.goto(URL);
  await add(page,P('A'),'01712345671'); await add(page,P('B'),'01712345672');
  await page.fill('#search','_A'); await page.fill('#search','');
  await expect(rows(page)).toHaveCount(2);
});
