import { defineConfig } from "@playwright/test";

// Screenshots of the finished sample site, compared with the pictures in visual/snapshots/.
// The pictures are made on Linux in the Playwright container (see README), so run these there.
export default defineConfig({
  testDir: "visual",
  snapshotPathTemplate: "{testDir}/snapshots/{projectName}/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://127.0.0.1:4173", deviceScaleFactor: 1 },
  projects: [
    { name: "narrow", use: { viewport: { width: 375, height: 800 } } },
    { name: "wide", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: "npm run build && node visual/serve.js",
    url: "http://127.0.0.1:4173",
    env: { CONTENT: "" }, // always the bundled samples
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
