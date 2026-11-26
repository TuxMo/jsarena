import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { RecordedRequirements } from "../../../../scripts/parity/enforcement/recorded-requirements.ts";

let directory: string;

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

function evidence(status: string): string {
  directory = mkdtempSync(join(tmpdir(), "jsarena-recorded-evidence-"));
  const folder = join(directory, "artifacts/parity/shell/desktop/signed-in-handle");
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "actual.png"), "image");
  writeFileSync(join(folder, "report.json"), JSON.stringify({ status }));
  return directory;
}

describe("RecordedRequirements", () => {
  it("accepts a recorded state whose geometry matches", () => {
    const root = evidence("match");
    const labels = ["shell/desktop/signed-in-handle"];
    expect(new RecordedRequirements(root, labels).violations()).toEqual([]);
  });

  it("reports a recorded state whose geometry differs", () => {
    const root = evidence("mismatch");
    const labels = ["shell/desktop/signed-in-handle"];
    expect(new RecordedRequirements(root, labels).violations()).toEqual([
      "Mismatch: shell/desktop/signed-in-handle",
    ]);
  });

  it("reports an uncaptured required state", () => {
    directory = mkdtempSync(join(tmpdir(), "jsarena-recorded-evidence-"));
    const requirements = new RecordedRequirements(directory, ["states/gallery/desktop/empty-data"]);
    expect(requirements.violations()).toContain(
      "Missing artifact: states/gallery/desktop/empty-data/actual.png",
    );
  });

  it("requires every canonical recorded fixture by default", () => {
    directory = mkdtempSync(join(tmpdir(), "jsarena-recorded-evidence-"));
    const violations = new RecordedRequirements(directory).violations();
    expect(violations).toContain("Missing artifact: shell/desktop/syncing/actual.png");
    expect(violations).toContain(
      "Missing artifact: states/gallery/desktop/maximum-count/actual.png",
    );
  });
});
