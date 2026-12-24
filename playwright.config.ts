import { defineConfig } from "@playwright/test";

// Les tests s'exécutent sur le site construit : lance « npm run build » avant « npm test ».
const port = 4317;
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 4,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "line",
  use: {
    baseURL: `http://localhost:${port}`,
    channel: process.env.CI ? undefined : "chrome",
    viewport: { width: 1360, height: 900 },
    reducedMotion: "reduce",
    serviceWorkers: "block",
    trace: "retain-on-failure",
  },
  webServer: { command: `npx next start -p ${port}`, url: `http://localhost:${port}`, reuseExistingServer: !process.env.CI },
});
