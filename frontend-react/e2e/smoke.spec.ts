import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test('landing page renders prerendered content, hydrates, and passes axe in light and dark', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /build your daily blocks/i })).toBeVisible();

  const lightAxe = await new AxeBuilder({ page }).analyze();
  expect(
    lightAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
  ).toEqual([]);

  await page.getByRole('button', { name: /switch to dark theme/i }).click();
  const darkAxe = await new AxeBuilder({ page }).analyze();
  expect(
    darkAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
  ).toEqual([]);
});

test('public auth and 404 routes render cleanly and pass axe', async ({ page }) => {
  for (const route of ['/login', '/signup', '/forgot-password', '/does-not-exist']) {
    await page.goto(route);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(
      axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
      `Axe violations on ${route}`,
    ).toEqual([]);
  }
});

test('admin entry renders separately and passes axe', async ({ page }) => {
  await page.route('**/api/refresh', (route) =>
    route.fulfill({ status: 200, json: { token: 'e2e-admin-token' } }),
  );
  await page.route('**/api/admin/meta', (route) =>
    route.fulfill({ status: 200, json: { environment: 'test', version: '1.0.0', role: 'super_admin' } }),
  );
  await page.route('**/api/admin/dashboard', (route) =>
    route.fulfill({ status: 200, json: { health: { status: 'ok' }, overview: {} } }),
  );

  await page.goto('/admin/');
  await expect(page.getByRole('heading', { name: /schedula admin/i })).toBeVisible();
  await expect(page.getByText('super_admin')).toBeVisible();
  const axe = await new AxeBuilder({ page }).analyze();
  expect(
    axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
  ).toEqual([]);
});
