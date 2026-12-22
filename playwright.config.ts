import { defineConfig } from "@playwright/test";

const PORT = 3187;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 4,
  // Four browsers draw GIFs at once, and the HD test keeps the processor busy beside them.
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    permissions: ["clipboard-read", "clipboard-write"],
    viewport: { width: 1360, height: 900 },
  },
  webServer: { command: `bunx next start -p ${PORT}`, port: PORT, reuseExistingServer: false },
});
