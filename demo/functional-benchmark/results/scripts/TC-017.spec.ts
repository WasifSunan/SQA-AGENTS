import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-017 Delete row', async ({ page }) => {
  await page.goto(URL);
  await add(page,P('A'),'01712345671'); await add(page,P('B'),'01712345672');
  await rows(page).first().getByRole('button',{name:'Delete'}).click();
  await expect(rows(page)).toHaveCount(1); await expect(page.locator('#count')).toHaveText('Total: 1');
});
