import { defineConfig } from "@playwright/test";

const baseURL = process.env.SMOKE_URL || "http://localhost:3140";
export default defineConfig({
  testDir: "tests/browser",
  workers: 1,
  use: { baseURL, trace: "retain-on-failure", reducedMotion: "reduce" },
  webServer: process.env.SMOKE_URL
    ? undefined
    : {
        command: "npm run start -- --port 3140",
        url: baseURL,
        env: { AI_ENABLED: "false" },
      },
});
