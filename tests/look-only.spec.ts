import { test, expect } from "@playwright/test";

// The demo account may look at everything but change nothing,
// so it should never see the buttons for editing and deleting
test("the demo account sees no edit or delete buttons", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL("/dashboard");

  // The project page
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await page.getByRole("link", { name: "Sample: Online Bookstore" }).click();
  await expect(page.getByRole("heading", { name: "Sample: Online Bookstore" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit project" })).toHaveCount(0);

  // A test case page. Wait for its steps before looking for buttons
  await page.getByRole("row", { name: "TC-12" }).getByRole("link").click();
  await expect(page.getByRole("heading", { name: "Steps" })).toBeVisible();
  await expect(page.getByText("Expected result").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit test case" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Edit step" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Delete step" })).toHaveCount(0);

  // Typing the address of the edit page does not help either
  await page.goto(`${page.url()}/edit`);
  await expect(page.getByText("Only a lead or a tester can edit or delete")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save changes" })).toHaveCount(0);
});