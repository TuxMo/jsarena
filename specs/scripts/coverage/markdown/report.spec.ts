import { describe, expect, it } from "vitest";
import { MarkdownReport } from "../../../../scripts/coverage/markdown/report.ts";
import { CoverageSummary } from "../../../../scripts/coverage/model/coverage-summary.ts";

const ROOT = "/work/jsarena";
function entry(covered: number, total: number) {
  const same = { total, covered, skipped: 0, pct: 0 };
  return { lines: same, statements: same, functions: same, branches: same };
}
function coverage(files: Readonly<Record<string, readonly [number, number]>>) {
  const entries = Object.entries(files).map(([path, [covered, total]]) => [
    `${ROOT}/${path}`,
    entry(covered, total),
  ]);
  const done = Object.values(files).reduce((sum, [covered]) => sum + covered, 0);
  const all = Object.values(files).reduce((sum, [, total]) => sum + total, 0);
  const summary = Object.fromEntries([["total", entry(done, all)], ...entries]);
  return new CoverageSummary(summary, ROOT).coverage();
}
function markdown(files: Readonly<Record<string, readonly [number, number]>>): string {
  return new MarkdownReport(coverage(files)).text();
}
describe("MarkdownReport", () => {
  it("opens with a heading and one row per metric with covered, total, and percent", () => {
    const text = markdown({ "src/a.ts": [3, 4] });
    expect(text).toContain("## Coverage");
    expect(text).toContain("| Statements | 3 | 4 | 75% |");
    expect(text).toContain("| Branches | 3 | 4 | 75% |");
    expect(text).toContain("| Functions | 3 | 4 | 75% |");
    expect(text).toContain("| Lines | 3 | 4 | 75% |");
  });
  it("says in words that every file is fully covered when none falls short", () => {
    const text = markdown({ "src/a.ts": [4, 4], "src/b.ts": [2, 2] });
    expect(text).toContain("All 2 files are fully covered.");
  });
  it("uses the singular for a single file", () => {
    expect(markdown({ "src/a.ts": [4, 4] })).toContain("The 1 file is fully covered.");
  });
  it("names every file that falls short, with its percentages", () => {
    const text = markdown({ "src/a.ts": [4, 4], "src/b.ts": [3, 4] });
    expect(text).toContain("Below 100%: 1 of 2 files.");
    expect(text).toContain("| `src/b.ts` | 75% | 75% | 75% | 75% |");
  });
  it("breaks the numbers down by folder", () => {
    const text = markdown({ "src/core/a.ts": [1, 2], "scripts/b.ts": [2, 2] });
    expect(text).toContain("| `scripts` | 100% | 100% | 100% | 100% |");
    expect(text).toContain("| `src/core` | 50% | 50% | 50% | 50% |");
  });
});
