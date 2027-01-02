import { test, expect } from "@playwright/test";

// Every test in this file starts logged in as the look-only demo account
test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL("/dashboard");
});

test("the dashboard shows the latest test runs", async ({ page }) => {
  const run = page.getByRole("row", { name: "Release 1.0 test run" });

  await expect(run).toContainText("Sample: Online Bookstore");
  await expect(run).toContainText("completed");
});

test("the project page shows its test cases", async ({ page }) => {
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await page.getByRole("link", { name: "Sample: Online Bookstore" }).click();

  await expect(page.getByRole("heading", { name: "Sample: Online Bookstore" })).toBeVisible();
  await expect(page.getByRole("row", { name: "TC-12" })).toBeVisible();
  await expect(page.getByRole("row", { name: "TC-16" })).toBeVisible();
});

test("a completed test run is locked", async ({ page }) => {
  await page.getByRole("link", { name: "Release 1.0 test run" }).click();

  await expect(page.getByRole("heading", { name: "Release 1.0 test run" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(5);

  // A locked run has no Save buttons
  await expect(page.getByRole("button", { name: "Save" })).toHaveCount(0);
});

test("the defect board shows all five columns", async ({ page }) => {
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await page.getByRole("link", { name: "Sample: Online Bookstore" }).click();
  await page.getByRole("link", { name: "Defects", exact: true }).click();
  await page.getByRole("link", { name: "Open defect board" }).click();

  await expect(page.getByRole("heading", { name: "Defect board" })).toBeVisible();
  await expect(page.getByRole("region", { name: /^open/ })).toBeVisible();
  await expect(page.getByRole("region", { name: /^in progress/ })).toBeVisible();
  await expect(page.getByRole("region", { name: /^ready for retest/ })).toBeVisible();
  await expect(page.getByRole("region", { name: /^closed/ })).toBeVisible();
  await expect(page.getByRole("region", { name: /^reopened/ })).toBeVisible();
});