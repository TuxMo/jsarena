import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SourceScan } from "../../../scripts/boundaries/scan.ts";

let root: string;

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

function project(files: Record<string, string>): string {
  root = mkdtempSync(join(tmpdir(), "jsarena-boundaries-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe("SourceScan", () => {
  it("reports each violation with its repository-relative path", () => {
    const found = new SourceScan(
      project({
        "src/core/engine/bad.ts": 'import { useState } from "react";',
        "src/server/logging/bad.ts": "console.log(1);",
        "src/core/versions/bad.ts": 'import { x } from "@src/server/app";',
      }),
    ).violations();
    expect(found).toEqual(
      expect.arrayContaining([
        { file: "src/core/engine/bad.ts", rule: "engine-import" },
        { file: "src/server/logging/bad.ts", rule: "console" },
        { file: "src/core/versions/bad.ts", rule: "core-import" },
      ]),
    );
    expect(found).toHaveLength(3);
  });

  it("reports nothing for a clean tree", () => {
    const found = new SourceScan(
      project({ "src/core/engine/ok.ts": "export const one = 1;" }),
    ).violations();
    expect(found).toEqual([]);
  });

  it("scans tsx files and ignores files that are not source", () => {
    const found = new SourceScan(
      project({
        "src/app/view.tsx": "console.warn(1);",
        "src/app/readme.md": "console.warn(1);",
      }),
    ).violations();
    expect(found).toEqual([{ file: "src/app/view.tsx", rule: "console" }]);
  });
});
