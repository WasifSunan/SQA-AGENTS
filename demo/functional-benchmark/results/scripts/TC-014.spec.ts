import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-014 Bangla name', async ({ page }) => {
  await page.goto(URL);
  await add(page,P('রহিম'),'01712345678');
  await page.fill('#search','রহিম');
  await expect(rows(page)).toHaveCount(1);
});
