import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ReleaseChecks } from "../../../scripts/release/checks.ts";
import { RepositoryTexts } from "../../../scripts/release/facts/texts.ts";
import { TrackedFiles } from "../../../scripts/release/facts/tracked-files.ts";

const TRACKED = [
  "README.md",
  "LICENSE",
  "NOTICE",
  "THIRD_PARTY_NOTICES.md",
  "AGENTS.md",
  "package.json",
  "pnpm-lock.yaml",
  "index.html",
  "src/main.tsx",
  "src/app/app.tsx",
  "docs/architecture.md",
  "docs/player-api.md",
  "docs/challenge-authoring.md",
  "docs/provenance.md",
  "docs/deployment.md",
  "docs/decisions.md",
  "docs/kiro-development-log.md",
  ".kiro/specs/sandbox/requirements.md",
  ".kiro/steering/product.md",
  "docs/release.md",
];
const CONTENTS = new Map([
  ["src/app/routes/page-routes.tsx", readFileSync("src/app/routes/page-routes.tsx", "utf8")],
  ["src/app/routes/app-route.ts", readFileSync("src/app/routes/app-route.ts", "utf8")],
  [
    "docs/release.md",
    "Owner authorization: owner-message\nCommit: 0123abc\nEngine version: 1\nDeployment: jsarena-production@42\n",
  ],
  [
    "wrangler.jsonc",
    '{"env": {"production": {"database_id": "5a1f0c2e-1111-4222-8333-444455556666"}}}',
  ],
  ["README.md", "Play at https://jsarena.com"],
]);
const SCRIPTS = {
  build: "vite build",
  typecheck: "tsc",
  lint: "biome ci",
  test: "vitest run",
  coverage: "vitest run --coverage",
  e2e: "playwright test",
  quality: "x",
};
const PASSING = { run: () => true };
describe("ReleaseChecks", () => {
  it("passes every check on a ready repository", () => {
    const results = ReleaseChecks.standard(PASSING).results(
      new TrackedFiles(TRACKED, []),
      new RepositoryTexts(CONTENTS, SCRIPTS),
    );
    expect(results.filter((result) => !result.isPassed())).toEqual([]);
  });
  it("runs the checks in release order", () => {
    const names = ReleaseChecks.standard(PASSING)
      .results(new TrackedFiles([], []), new RepositoryTexts(new Map(), {}))
      .map((result) => result.name);
    expect(names).toEqual([
      "kiro-artifacts",
      "required-files",
      "routes",
      "commands",
      "placeholders",
      "secrets",
      "owner-authorization",
      "production-database",
      "release-record",
      "command:typecheck",
      "command:lint",
    ]);
  });
});
