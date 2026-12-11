import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 3,
  use: {
    baseURL: "http://127.0.0.1:4184",
    launchOptions: { executablePath: process.env.PAEOC_CHROMIUM },
  },
  webServer: {
    command: "python3 -m http.server 4184 --bind 127.0.0.1 --directory out",
    url: "http://127.0.0.1:4184",
    reuseExistingServer: false,
  },
});
