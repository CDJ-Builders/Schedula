import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test('landing page renders prerendered content and hydrates cleanly', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /schedula/i })).toBeVisible();
  const axeResults = await new AxeBuilder({ page }).analyze();
  const seriousOrCritical = axeResults.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(seriousOrCritical).toEqual([]);
});

test('admin entry renders separately', async ({ page }) => {
  await page.goto('/admin/');
  await expect(page.getByRole('heading', { name: /schedula admin/i })).toBeVisible();
});
