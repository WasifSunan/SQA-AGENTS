import { test } from '@playwright/test';
import { URL, P, add, rows, expect } from './helpers';

test('TC-016 Delete under filter removes the filtered row', async ({ page }) => {
  test.fail(true, 'Known defect FUN-004');
  await page.goto(URL);
  await add(page,P('Alpha'),'01712345671'); await add(page,P('Beta'),'01712345672'); await add(page,P('Gamma'),'01712345673');
  await page.fill('#search','Gamma'); await rows(page).first().getByRole('button',{name:'Delete'}).click();
  await page.fill('#search','');
  await expect(page.locator('#rows')).not.toContainText(P('Gamma'));
  await expect(page.locator('#rows')).toContainText(P('Alpha'));
});
