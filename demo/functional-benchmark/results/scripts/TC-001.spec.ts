import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-001 Add valid customer', async ({ page }) => {
  await page.goto(URL);
  await add(page,P('Rahim'),'01712345678');
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText(P('Rahim'));
  await expect(rows(page).first()).toContainText('01712345678');
});
