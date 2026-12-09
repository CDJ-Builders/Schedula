import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test('landing page renders prerendered content, hydrates, and passes axe', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /build your daily blocks/i })).toBeVisible();
  const axeResults = await new AxeBuilder({ page }).analyze();
  const seriousOrCritical = axeResults.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(seriousOrCritical).toEqual([]);
});

test('public auth routes render cleanly', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();

  await page.goto('/signup');
  await expect(page.getByRole('heading', { name: /create your account/i })).toBeVisible();

  await page.goto('/forgot-password');
  await expect(page.getByRole('heading', { name: /reset your password/i })).toBeVisible();
});

test('admin entry renders separately', async ({ page }) => {
  await page.goto('/admin/');
  await expect(page.getByRole('heading', { name: /schedula admin/i })).toBeVisible();
});
