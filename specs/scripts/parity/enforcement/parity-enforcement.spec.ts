import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ParityEnforcement } from "../../../../scripts/parity/enforcement/parity-enforcement.ts";
import { RecordedRequirements } from "../../../../scripts/parity/enforcement/recorded-requirements.ts";

let directory: string;

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

function project(status: string, complete = true, approval = "owner-approved"): string {
  directory = mkdtempSync(join(tmpdir(), "jsarena-enforcement-"));
  const reference = join(directory, "docs/design/references/desktop/landing.png");
  mkdirSync(join(directory, "docs/design/references/desktop"), { recursive: true });
  writeFileSync(reference, "reference");
  const checksum = createHash("sha256").update("reference").digest("hex");
  writeFileSync(
    join(directory, "docs/design/reference-manifest.md"),
    `| Landing | \`references/desktop/landing.png\` | \`${checksum}\` | direction-approved | |`,
  );
  const evidence = join(directory, "artifacts/parity/landing/desktop/signed-out");
  mkdirSync(evidence, { recursive: true });
  writeFileSync(join(evidence, "report.json"), JSON.stringify({ status, approval }));
  for (const name of ["actual.png", "side-by-side.png", "overlay.png", "diff.png"]) {
    if (complete) {
      writeFileSync(join(evidence, name), name);
    }
  }
  return directory;
}

describe("ParityEnforcement", () => {
  it("accepts complete evidence whose report is an exact match", () => {
    const root = project("match");
    expect(enforcement(root).violations()).toEqual([]);
  });

  it("reports a visual mismatch", () => {
    const root = project("mismatch");
    expect(enforcement(root).violations()).toEqual(["Mismatch: landing/desktop/signed-out"]);
  });

  it("reports an exact comparison that the owner has not approved", () => {
    const root = project("match", true, "pending-owner-review");
    expect(enforcement(root).violations()).toEqual(["Unapproved: landing/desktop/signed-out"]);
  });

  it("reports missing review artifacts", () => {
    const root = project("match", false);
    expect(enforcement(root).violations()).toContain(
      "Missing artifact: landing/desktop/signed-out/actual.png",
    );
  });
});

function enforcement(root: string): ParityEnforcement {
  return new ParityEnforcement(root, new RecordedRequirements(root, []));
}
