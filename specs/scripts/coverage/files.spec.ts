import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { writeCoverageReports } from "../../../scripts/coverage/files.ts";

let directory: string;

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

function project(withSummary = true): string {
  directory = mkdtempSync(join(tmpdir(), "jsarena-coverage-"));
  mkdirSync(join(directory, "coverage"));
  if (withSummary) {
    const same = { total: 2, covered: 2, skipped: 0, pct: 100 };
    const file = { lines: same, statements: same, functions: same, branches: same };
    const summary = { total: file, [join(directory, "src/a.ts")]: file };
    writeFileSync(join(directory, "coverage/coverage-summary.json"), JSON.stringify(summary));
  }
  return directory;
}

describe("writeCoverageReports", () => {
  it("writes a Markdown summary next to the coverage data", () => {
    writeCoverageReports(project(), "abc1234");
    expect(readFileSync(join(directory, "coverage/summary.md"), "utf8")).toContain(
      "| Lines | 2 | 2 | 100% |",
    );
  });

  it("writes a single-page HTML report labelled with the commit", () => {
    writeCoverageReports(project(), "abc1234");
    const page = readFileSync(join(directory, "coverage/report.html"), "utf8");
    expect(page).toContain("JS Arena coverage · abc1234");
    expect(page).toContain("<code>src/a.ts</code>");
  });

  it("tells the reader to run the specs first when there is no coverage data", () => {
    expect(() => writeCoverageReports(project(false), "abc1234")).toThrow(
      "Run pnpm coverage first",
    );
  });
});
