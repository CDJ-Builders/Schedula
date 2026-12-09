import { expect, test } from './fixtures';

test('landing page renders prerendered content and hydrates cleanly', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /schedula/i })).toBeVisible();
});

test('admin entry renders separately', async ({ page }) => {
  await page.goto('/admin/');
  await expect(page.getByRole('heading', { name: /schedula admin/i })).toBeVisible();
});
