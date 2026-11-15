import { describe, expect, it } from "vitest";
import { CoverageSummary } from "../../../../scripts/coverage/model/coverage-summary.ts";
import { Metrics } from "../../../../scripts/coverage/model/metrics.ts";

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
  const covered = Object.values(files).reduce((sum, [done]) => sum + done, 0);
  const total = Object.values(files).reduce((sum, [, all]) => sum + all, 0);
  const summary = Object.fromEntries([["total", entry(covered, total)], ...entries]);
  return new CoverageSummary(summary, ROOT).coverage();
}
describe("Coverage.shortFiles", () => {
  it("lists the files with any metric below 100 percent", () => {
    const short = coverage({ "src/a.ts": [4, 4], "src/b.ts": [3, 4] }).shortFiles();
    expect(short.map((file) => file.name)).toEqual(["src/b.ts"]);
  });
  it("lists nothing when everything is covered", () => {
    expect(coverage({ "src/a.ts": [4, 4] }).shortFiles()).toEqual([]);
  });
});
describe("Coverage.byFolder", () => {
  it("adds up the files of each top-level source folder", () => {
    const folders = coverage({
      "src/core/a.ts": [1, 2],
      "src/core/b.ts": [3, 4],
      "scripts/c.ts": [5, 5],
    }).byFolder();
    const lines = folders.map(({ name, measures }) => {
      const measure = Metrics.standard().each((metric) => metric.measureIn(measures))[3];
      return [name, measure?.covered, measure?.total, measure?.percent()];
    });
    expect(lines).toEqual([
      ["scripts", 5, 5, 100],
      ["src/core", 4, 6, 66.67],
    ]);
  });
});
