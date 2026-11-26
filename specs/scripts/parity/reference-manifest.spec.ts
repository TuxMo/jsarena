import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ReferenceManifest } from "../../../scripts/parity/reference-manifest.ts";

let directory: string;

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

function project(contents: string, checksum: string): string {
  directory = mkdtempSync(join(tmpdir(), "jsarena-parity-"));
  mkdirSync(join(directory, "docs/design/references/desktop"), { recursive: true });
  writeFileSync(join(directory, "docs/design/references/desktop/landing.png"), contents);
  writeFileSync(
    join(directory, "docs/design/reference-manifest.md"),
    `| Landing | \`references/desktop/landing.png\` | \`${checksum}\` | direction-approved | |`,
  );
  return directory;
}

function checksum(contents: string): string {
  return createHash("sha256").update(contents).digest("hex");
}

describe("ReferenceManifest", () => {
  it("returns the verified reference identity", () => {
    const root = project("reference", checksum("reference"));
    expect(new ReferenceManifest(root).verified().identities()).toEqual([
      "desktop/landing:docs/design/references/desktop/landing.png",
    ]);
  });

  it("refuses a reference whose content changed after approval", () => {
    const root = project("changed", checksum("approved"));
    expect(() => new ReferenceManifest(root).verified()).toThrow(
      "Reference checksum differs: docs/design/references/desktop/landing.png",
    );
  });

  it("refuses a manifest without reference records", () => {
    const root = project("reference", checksum("reference"));
    writeFileSync(join(root, "docs/design/reference-manifest.md"), "# Empty");
    expect(() => new ReferenceManifest(root).verified()).toThrow(
      "Reference manifest contains no image records",
    );
  });
});
