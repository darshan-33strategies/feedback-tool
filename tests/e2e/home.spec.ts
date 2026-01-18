import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('loads successfully', async ({ page }) => {
    await page.goto('/');
    expect(page.url()).toContain('/');
  });

  test('page responds with 200 status', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
  });

  test('contains expected content elements', async ({ page }) => {
    await page.goto('/');

    // Verify the page has loaded with visible content
    await expect(page.locator('main')).toBeVisible();
  });
});