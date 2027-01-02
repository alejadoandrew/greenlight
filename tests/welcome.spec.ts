import { test, expect } from "@playwright/test";

test("welcome page leads to the login page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Greenlight" })).toBeVisible();

  await page.getByRole("link", { name: "Log in or sign up" }).click();

  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("heading", { name: "Log in to Greenlight" })).toBeVisible();
});