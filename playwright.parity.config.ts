import { execFileSync } from "node:child_process";
import { defineConfig } from "@playwright/test";
import { ReferenceManifest } from "./scripts/parity/reference-manifest.ts";
import { ADDRESS, PORT } from "./specs/journeys/harness/address.ts";

new ReferenceManifest(process.cwd()).verified();

const HARNESS = "wrangler.journeys.jsonc";
const STATE = ".wrangler/parity";
const VARIABLES = [
  "BETTER_AUTH_SECRET:parity-secret-parity-secret-parity-1234",
  `BETTER_AUTH_URL:${ADDRESS}`,
  "GOOGLE_CLIENT_ID:parity-client-id",
  "GOOGLE_CLIENT_SECRET:parity-client-secret",
]
  .map((variable) => `--var ${variable}`)
  .join(" ");
const MIGRATE = `wrangler d1 migrations apply DB --local --config ${HARNESS} --persist-to ${STATE}`;
const SERVE = `wrangler dev --config ${HARNESS} --persist-to ${STATE} --ip 127.0.0.1 --port ${PORT} ${VARIABLES}`;
const revision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" });

export default defineConfig({
  testDir: "specs/parity",
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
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
  webServer: {
    command: `pnpm build && pnpm exec ${MIGRATE} && pnpm exec ${SERVE}`,
    url: ADDRESS,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { WRANGLER_SEND_METRICS: "false", CI: "true", PARITY_COMMIT: revision.trim() },
  },
});
