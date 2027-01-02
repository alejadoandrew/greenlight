import { test, expect } from "@playwright/test";

// Use a phone-sized screen for every test in this file
test.use({ viewport: { width: 390, height: 844 } });

test("phones show cards and one defect column at a time", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL("/dashboard");

  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await page.getByRole("link", { name: "Sample: Online Bookstore" }).click();

  // Test cases are cards on a phone, not a table
  await expect(page.getByRole("listitem").filter({ hasText: "TC-12" })).toBeVisible();
  await expect(page.getByRole("table")).toBeHidden();

  await page.getByRole("link", { name: "Defects", exact: true }).click();
  await page.getByRole("link", { name: "Open defect board" }).click();

  // The board starts on the open column
  await expect(page.getByRole("region", { name: /^open/ })).toBeVisible();
  await expect(page.getByRole("region", { name: /^closed/ })).toBeHidden();

  // Picking another column swaps them
  await page.getByRole("link", { name: /^closed/ }).click();
  await expect(page.getByRole("region", { name: /^closed/ })).toBeVisible();
  await expect(page.getByRole("region", { name: /^open/ })).toBeHidden();
});