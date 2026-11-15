import { defineConfig } from "@playwright/test";
import { ADDRESS, PORT } from "./specs/journeys/harness/address";

const HARNESS = "wrangler.journeys.jsonc";
const STATE = ".wrangler/journeys";
const VARIABLES = [
  "BETTER_AUTH_SECRET:journey-secret-journey-secret-journey-1234",
  `BETTER_AUTH_URL:${ADDRESS}`,
  "GOOGLE_CLIENT_ID:journey-client-id",
  "GOOGLE_CLIENT_SECRET:journey-client-secret",
]
  .map((variable) => `--var ${variable}`)
  .join(" ");
const MIGRATE = `wrangler d1 migrations apply DB --local --config ${HARNESS} --persist-to ${STATE}`;
const SERVE = `wrangler dev --config ${HARNESS} --persist-to ${STATE} --ip 127.0.0.1 --port ${PORT} ${VARIABLES}`;
export default defineConfig({
  testDir: "specs/journeys",
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: ADDRESS,
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `rm -rf ${STATE} && pnpm build && pnpm exec ${MIGRATE} && pnpm exec ${SERVE}`,
    url: ADDRESS,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { WRANGLER_SEND_METRICS: "false", CI: "true" },
  },
});
