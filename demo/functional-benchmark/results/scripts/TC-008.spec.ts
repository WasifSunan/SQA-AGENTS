import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-008 Non-digit phone rejected', async ({ page }) => {
  await page.goto(URL);
  for (const p of ['0171234567a','+8801712345','017 1234567','01712-34567']) await add(page,P('Sym'),p);
  await expect(rows(page)).toHaveCount(0);
});
