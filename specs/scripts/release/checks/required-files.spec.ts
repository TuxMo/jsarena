import { describe, expect, it } from "vitest";
import { RequiredFilesCheck } from "../../../../scripts/release/checks/required-files.ts";
import { TrackedFiles } from "../../../../scripts/release/facts/tracked-files.ts";

const REQUIRED = [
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
];
function outcome(paths: readonly string[]) {
  const tracked = new TrackedFiles(paths, []);
  return new RequiredFilesCheck().result(tracked);
}
describe("RequiredFilesCheck", () => {
  it("passes when every file is tracked", () => {
    const result = outcome(REQUIRED);
    expect([result.isPassed(), result.detail()]).toEqual([true, "All present"]);
  });
  it("names each missing file", () => {
    const tracked = REQUIRED.filter((file) => file !== "LICENSE" && file !== "docs/player-api.md");
    const result = outcome(tracked);
    expect([result.name, result.isPassed(), result.detail()]).toEqual([
      "required-files",
      false,
      "Missing: LICENSE, docs/player-api.md",
    ]);
  });
});
