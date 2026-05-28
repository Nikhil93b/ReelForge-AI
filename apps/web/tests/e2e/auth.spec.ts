import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should display sign in page', async ({ page }) => {
    await page.goto('http://localhost:3000/auth/signin');
    
    // Check if sign in form is present
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button:has-text("Sign In")')).toBeVisible();
  });

  test('should show validation error for empty email', async ({ page }) => {
    await page.goto('http://localhost:3000/auth/signin');
    
    // Try to submit without email
    await page.click('button:has-text("Sign In")');
    
    // Should show validation error
    await expect(page.locator('text=Email is required')).toBeVisible();
  });

  test('should show validation error for empty password', async ({ page }) => {
    await page.goto('http://localhost:3000/auth/signin');
    
    // Fill email but not password
    await page.fill('input[name="email"]', 'test@example.com');
    await page.click('button:has-text("Sign In")');
    
    // Should show validation error
    await expect(page.locator('text=Password is required')).toBeVisible();
  });

  test('should redirect to dashboard after successful sign in', async ({ page }) => {
    await page.goto('http://localhost:3000/auth/signin');
    
    // Fill in credentials
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    
    // Submit form
    await page.click('button:has-text("Sign In")');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 5000 });
  });

  test('should display sign up link', async ({ page }) => {
    await page.goto('http://localhost:3000/auth/signin');
    
    // Check if sign up link is present
    await expect(page.locator('text=Sign up')).toBeVisible();
  });

  test('should navigate to sign up page', async ({ page }) => {
    await page.goto('http://localhost:3000/auth/signin');
    
    // Click sign up link
    await page.click('text=Sign up');
    
    // Should navigate to sign up page
    await expect(page).toHaveURL(/\/auth\/signup/, { timeout: 5000 });
  });
});
