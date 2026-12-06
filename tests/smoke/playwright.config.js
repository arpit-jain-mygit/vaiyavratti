// Smoke tests for the Vyavrati single-page app.
//
// By default they serve the repo's index.html locally.
// To test a deployed site instead, set SMOKE_URL, for example:
//   SMOKE_URL=https://d1tjpx2l9q6buv.cloudfront.net npm test
const { defineConfig } = require("@playwright/test");

const remote = process.env.SMOKE_URL;

module.exports = defineConfig({
  testDir: ".",
  testMatch: "*.spec.js",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: remote || "http://127.0.0.1:8080",
    viewport: { width: 390, height: 844 },
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  webServer: remote
    ? undefined
    : {
        // Serve the repo root so index.html is available at /index.html
        command: "python3 -m http.server 8080 --bind 127.0.0.1 --directory ../..",
        url: "http://127.0.0.1:8080/index.html",
        reuseExistingServer: true,
        timeout: 20_000,
      },
});
