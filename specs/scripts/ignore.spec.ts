import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SOURCE_FOLDERS = [".github", ".kiro", "docs", "scripts", "specs", "src"];

function filesUnder(folder: string): string[] {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

function ignoredAmong(files: readonly string[]): string[] {
  try {
    const output = execFileSync("git", ["check-ignore", "--no-index", "--stdin"], {
      input: files.join("\n"),
      encoding: "utf8",
    });
    return output.split("\n").filter((line) => line.length > 0);
  } catch {
    return [];
  }
}

describe("the ignore rules", () => {
  it("hide none of the source, spec, documentation, or pipeline files", () => {
    const files = SOURCE_FOLDERS.flatMap(filesUnder);
    expect(ignoredAmong(files)).toEqual([]);
  });

  it("still hide generated output", () => {
    const generated = ["coverage/index.html", "dist/index.html", "size-report.md", ".env"];
    expect(ignoredAmong(generated)).toEqual(generated);
  });
});
