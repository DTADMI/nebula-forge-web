import { test, expect } from "@playwright/test";

test("home page loads", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toContainText("Nebula Forge");
});

test("about page loads", async ({ page }) => {
  const response = await page.goto("/about");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toContainText("About");
});

test("contact page loads", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator("h1")).toContainText("Contact");
});

test("404 page renders", async ({ page }) => {
  const response = await page.goto("/nonexistent-page");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toContainText("404");
});

test("admin login redirects", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("legal pages load", async ({ page }) => {
  await page.goto("/legal/terms");
  await expect(page.locator("h1")).toContainText("Terms");

  await page.goto("/legal/privacy");
  await expect(page.locator("h1")).toContainText("Privacy");

  await page.goto("/legal/cookies");
  await expect(page.locator("h1")).toContainText("Cookie");
});
