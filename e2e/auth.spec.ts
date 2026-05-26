import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test("should display sign up page", async ({ page }) => {
    await page.goto("/auth/signup");
    await expect(page.locator("h1")).toContainText("Sign Up");
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
  });

  test("should display sign in page", async ({ page }) => {
    await page.goto("/auth/signin");
    await expect(page.locator("h1")).toContainText("Sign In");
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
  });

  test("should navigate between sign up and sign in", async ({ page }) => {
    await page.goto("/auth/signup");
    await page.click('text=Sign in');
    await expect(page).toHaveURL("/auth/signin");
    
    await page.click('text=Sign up');
    await expect(page).toHaveURL("/auth/signup");
  });

  test("should show validation error on empty form submission", async ({ page }) => {
    await page.goto("/auth/signup");
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Missing required fields')).toBeVisible();
  });
});
