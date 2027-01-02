import { test, expect } from "@playwright/test";

// A made-up invitation. It is shaped like a real one but does not exist
const fakeInvite = "/invite/00000000-0000-4000-8000-000000000000";

test("an invite link asks a logged-out person to log in first", async ({ page }) => {
  await page.goto(fakeInvite);
  await expect(page).toHaveURL(/\/login\?next=/);
  await expect(page.getByText("You have been invited to a project.")).toBeVisible();

  // The note stays when the person switches to creating an account
  await page.getByRole("button", { name: "New here? Create an account" }).click();
  await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await expect(page.getByText("You have been invited to a project.")).toBeVisible();
});

test("the demo account sees the team but can't manage it", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL("/dashboard");

  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await page.getByRole("link", { name: "Sample: Online Bookstore" }).click();
  await page.getByRole("link", { name: "Team", exact: true }).click();

  // Wait for the list before looking for buttons
  await expect(page.getByText("demo-lead@example.com")).toBeVisible();
  await expect(page.getByRole("button", { name: "Create invite link" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Save role" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Remove" })).toHaveCount(0);

  // An invitation that does not exist shows a clear message
  await page.goto(fakeInvite);
  await expect(page.getByRole("heading", { name: "This invite link does not work" })).toBeVisible();
});