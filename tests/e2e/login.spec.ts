import { test, expect } from '@playwright/test';

test.describe('Login Page', () => {
  test('renders login form', async ({ page }) => {
    await page.goto('/login');

    await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible();
    await expect(page.getByRole('button', { name: /send magic link/i })).toBeVisible();
  });

  test('shows validation for empty email', async ({ page }) => {
    await page.goto('/login');

    const submitButton = page.getByRole('button', { name: /send magic link/i });
    const emailInput = page.getByPlaceholder('you@example.com');

    // HTML5 validation should prevent submission
    await submitButton.click();

    // Check that we're still on login page (form didn't submit)
    await expect(page).toHaveURL('/login');
  });

  test('email input accepts valid email format', async ({ page }) => {
    await page.goto('/login');

    const emailInput = page.getByPlaceholder('you@example.com');
    await emailInput.fill('test@example.com');

    await expect(emailInput).toHaveValue('test@example.com');
  });

  test('submit button shows loading state when clicked with valid email', async ({ page }) => {
    await page.goto('/login');

    const emailInput = page.getByPlaceholder('you@example.com');
    await emailInput.fill('test@example.com');

    const submitButton = page.getByRole('button', { name: /send magic link/i });
    await submitButton.click();

    // Button should show loading text
    await expect(page.getByRole('button', { name: /sending/i })).toBeVisible();
  });
});