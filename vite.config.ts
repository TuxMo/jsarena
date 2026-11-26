import { fileURLToPath } from "node:url";
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const BROWSER_SPECS = "specs/**/*.browser.spec.{ts,tsx}";
const WORKER_SPECS = "specs/**/*.worker.spec.ts";
const ALIASES = {
  "@src": fileURLToPath(new URL("./src", import.meta.url)),
  "@specs": fileURLToPath(new URL("./specs", import.meta.url)),
};

const SLOW_RUNNER_MILLISECONDS = 30_000;

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "route-copy",
              test: /src[\\/]core[\\/]ui[\\/]locale[\\/]en\.json/,
            },
          ],
        },
      },
    },
  },
  plugins: [react()],
  resolve: {
    alias: ALIASES,
  },
  worker: {
    format: "es",
  },
  optimizeDeps: {
    include: [
      "@jitl/quickjs-wasmfile-release-sync",
      "quickjs-emscripten-core",
      "react",
      "react/jsx-dev-runtime",
      "react-dom/client",
      "react-router",
      "phaser",
      "fast-check",
      "@codemirror/commands",
      "@codemirror/lang-javascript",
      "@codemirror/language",
      "@codemirror/lint",
      "@codemirror/state",
      "@codemirror/view",
    ],
  },
  test: {
    testTimeout: SLOW_RUNNER_MILLISECONDS,
    hookTimeout: SLOW_RUNNER_MILLISECONDS,
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["specs/**/*.spec.{ts,tsx}"],
          exclude: [
            BROWSER_SPECS,
            WORKER_SPECS,
            "specs/journeys/**",
            "specs/parity/**",
            "specs/visual/**",
          ],
          setupFiles: ["specs/helpers/platform/unit-setup.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "browser",
          include: [BROWSER_SPECS],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({ launchOptions: { channel: "chrome" } }),
            instances: [{ browser: "chromium" }],
            viewport: { width: 1280, height: 900 },
          },
        },
      },
      {
        resolve: { alias: ALIASES },
        plugins: [
          cloudflareTest({
            wrangler: { configPath: "./wrangler.test.jsonc" },
            miniflare: {
              bindings: {
                BETTER_AUTH_SECRET: "spec-secret-spec-secret-spec-secret-1234",
                BETTER_AUTH_URL: "https://jsarena.test",
                GOOGLE_CLIENT_ID: "spec-client-id",
                GOOGLE_CLIENT_SECRET: "spec-client-secret",
              },
            },
          }),
        ],
        test: {
          name: "worker",
          include: [WORKER_SPECS],
          setupFiles: ["specs/helpers/platform/worker-setup.ts"],
          testTimeout: SLOW_RUNNER_MILLISECONDS,
          hookTimeout: SLOW_RUNNER_MILLISECONDS,
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}", "scripts/**/*.ts"],
      reporter: ["text", "html", "json-summary"],
      thresholds: {
        lines: 100,
        branches: 100,
        functions: 100,
        statements: 100,
      },
    },
  },
});
