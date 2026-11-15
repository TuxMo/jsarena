import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CoverageTool } from "../../../scripts/coverage/tool.ts";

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
describe("CoverageTool", () => {
  it("writes a Markdown summary next to the coverage data", () => {
    new CoverageTool(project(), "abc1234").write();
    expect(readFileSync(join(directory, "coverage/summary.md"), "utf8")).toContain(
      "| Lines | 2 | 2 | 100% |",
    );
  });
  it("writes a single-page HTML report labelled with the commit", () => {
    new CoverageTool(project(), "abc1234").write();
    const page = readFileSync(join(directory, "coverage/report.html"), "utf8");
    expect(page).toContain("JS Arena coverage · abc1234");
    expect(page).toContain("<code>src/a.ts</code>");
  });
  it("tells the reader to run the specs first when there is no coverage data", () => {
    expect(() => new CoverageTool(project(false), "abc1234").write()).toThrow(
      "Run pnpm coverage first",
    );
  });
});
