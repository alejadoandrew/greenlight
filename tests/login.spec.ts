import { test, expect } from "@playwright/test";

test("logged-out visitors are sent to the login page", async ({ page }) => {
  await page.goto("/projects");

  await expect(page).toHaveURL("/login");
});

test("a wrong password shows an error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Log in", exact: true }).click();

  await expect(page.getByText("Invalid login credentials")).toBeVisible();
  await expect(page).toHaveURL("/login");
});

test("the demo button opens the dashboard, and log out works", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try the demo" }).click();

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("You are using the demo account.")).toBeVisible();

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/login");

  // After logging out, the dashboard is closed again
  await page.goto("/dashboard");
  await expect(page).toHaveURL("/login");
});