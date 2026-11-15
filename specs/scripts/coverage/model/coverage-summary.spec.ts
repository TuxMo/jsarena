import { describe, expect, it } from "vitest";
import { CoverageSummary } from "../../../../scripts/coverage/model/coverage-summary.ts";
import { Metrics } from "../../../../scripts/coverage/model/metrics.ts";

const ROOT = "/work/jsarena";
function measure(covered: number, total: number) {
  return { total, covered, skipped: 0, pct: 0 };
}
function entry(covered: number, total: number) {
  const same = measure(covered, total);
  return { lines: same, statements: same, functions: same, branches: same };
}
function summary(files: Readonly<Record<string, readonly [number, number]>>): unknown {
  const entries = Object.entries(files).map(([path, [covered, total]]) => [
    `${ROOT}/${path}`,
    entry(covered, total),
  ]);
  const covered = Object.values(files).reduce((sum, [done]) => sum + done, 0);
  const total = Object.values(files).reduce((sum, [, all]) => sum + all, 0);
  return Object.fromEntries([["total", entry(covered, total)], ...entries]);
}
function read(files: Readonly<Record<string, readonly [number, number]>>) {
  return new CoverageSummary(summary(files), ROOT).coverage();
}
describe("CoverageSummary", () => {
  it("reads covered, total, and percent for every metric of the whole project", () => {
    const { totals } = read({ "src/a.ts": [3, 4] });
    const measures = Metrics.standard().each((metric) => metric.measureIn(totals));
    expect(measures.map(({ covered, total }) => [covered, total])).toEqual([
      [3, 4],
      [3, 4],
      [3, 4],
      [3, 4],
    ]);
  });
  it("names each file relative to the project and lists them in path order", () => {
    const { files } = read({ "src/b.ts": [1, 1], "src/a.ts": [1, 1] });
    expect(files.map((file) => file.name)).toEqual(["src/a.ts", "src/b.ts"]);
  });
  it("works out the percent itself, rounded to two decimals", () => {
    const { totals } = read({ "src/a.ts": [2, 3] });
    expect(Metrics.standard().each((metric) => metric.percentIn(totals))[3]).toBe("66.67%");
  });
  it("treats a file with nothing to cover as fully covered", () => {
    const { totals } = read({ "src/types.ts": [0, 0] });
    expect(Metrics.standard().each((metric) => metric.percentIn(totals))[1]).toBe("100%");
  });
  it("refuses data that is not a coverage summary", () => {
    expect(() => new CoverageSummary({ nope: true }, ROOT).coverage()).toThrow(
      "not a coverage summary",
    );
  });
  it.each([["text"], [null], [undefined], [7]])("refuses %s, which is not an object", (value) => {
    expect(() => new CoverageSummary(value, ROOT).coverage()).toThrow("not a coverage summary");
  });
});
