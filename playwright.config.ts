import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:3000";

// GitHub sets CI to "true" on its own computers
const isCI = !!process.env.CI;

export default defineConfig({
  // Where the test files are
  testDir: "./tests",
  reporter: [["list"], ["html", { open: "never" }]],
  // GitHub's computers are far from the database, so wait a little longer
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    // Keep a recording of any test that fails
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Start the app before the tests, or use the one already running
  webServer: {
    command: isCI ? "npm run start" : "npm run dev",
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});