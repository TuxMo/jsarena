import { describe, expect, it } from "vitest";
import { KiroArtifactsCheck } from "../../../../scripts/release/checks/kiro-artifacts.ts";
import { TrackedFiles } from "../../../../scripts/release/facts/tracked-files.ts";

function outcome(paths: readonly string[], ignored: readonly string[] = []) {
  const tracked = new TrackedFiles(paths, ignored);
  return new KiroArtifactsCheck().result(tracked);
}
describe("KiroArtifactsCheck", () => {
  it("passes when specs and steering are tracked", () => {
    const result = outcome([".kiro/specs/sandbox/requirements.md", ".kiro/steering/product.md"]);
    expect([result.name, result.isPassed(), result.detail()]).toEqual([
      "kiro-artifacts",
      true,
      "Specs and steering are tracked",
    ]);
  });
  it("fails when no spec is tracked", () => {
    expect(outcome(["README.md"]).isPassed()).toBe(false);
  });
  it("fails when any .kiro file is hidden by ignore rules", () => {
    const result = outcome([".kiro/specs/a.md", ".kiro/steering/b.md"], [".kiro/specs/secret.md"]);
    expect([result.isPassed(), result.detail()]).toEqual([
      false,
      "Ignored by Git: .kiro/specs/secret.md",
    ]);
  });
});
