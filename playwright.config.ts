import { defineConfig } from "@playwright/test";

const PORT = 3187;
// Set SITE_URL to test a site that is already running, such as the Docker version.
const { SITE_URL } = process.env;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 4,
  // Four browsers draw GIFs at once, and the HD test keeps the processor busy beside them.
  expect: { timeout: 10_000 },
  use: {
    baseURL: SITE_URL ?? `http://localhost:${PORT}`,
    channel: "chrome",
    permissions: ["clipboard-read", "clipboard-write"],
    viewport: { width: 1360, height: 900 },
  },
  webServer: SITE_URL ? undefined : { command: `bunx next start -p ${PORT}`, port: PORT, reuseExistingServer: false },
});
