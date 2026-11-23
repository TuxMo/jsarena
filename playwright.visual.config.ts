import { defineConfig } from "@playwright/test";
import { BaselineUpdatePolicy } from "./scripts/visual/baseline-policy";
import { ADDRESS, PORT } from "./specs/journeys/harness/address";

new BaselineUpdatePolicy(process.env, process.argv).assert();

const HARNESS = "wrangler.journeys.jsonc";
const STATE = ".wrangler/visual";
const VARIABLES = [
  "BETTER_AUTH_SECRET:visual-secret-visual-secret-visual-1234",
  `BETTER_AUTH_URL:${ADDRESS}`,
  "GOOGLE_CLIENT_ID:visual-client-id",
  "GOOGLE_CLIENT_SECRET:visual-client-secret",
]
  .map((variable) => `--var ${variable}`)
  .join(" ");
const MIGRATE = `wrangler d1 migrations apply DB --local --config ${HARNESS} --persist-to ${STATE}`;
const SERVE = `wrangler dev --config ${HARNESS} --persist-to ${STATE} --ip 127.0.0.1 --port ${PORT} ${VARIABLES}`;

export default defineConfig({
  testDir: "specs/visual",
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  snapshotPathTemplate: "{testDir}/baselines/{projectName}/{testFilePath}/{arg}{ext}",
  use: {
    baseURL: ADDRESS,
    channel: "chrome",
    trace: "retain-on-failure",
    deviceScaleFactor: 1,
    colorScheme: "dark",
    locale: "en-US",
    timezoneId: "UTC",
    reducedMotion: "reduce",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1672, height: 941 } } },
    { name: "tablet", use: { viewport: { width: 1024, height: 768 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: `rm -rf ${STATE} && pnpm build && pnpm exec ${MIGRATE} && pnpm exec ${SERVE}`,
    url: ADDRESS,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { WRANGLER_SEND_METRICS: "false", CI: "true" },
  },
});
