import { describe, expect, it } from "vitest";
import {
  groupByFolder,
  incomplete,
  METRICS,
  readCoverage,
} from "../../../scripts/coverage/summary.ts";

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

describe("readCoverage", () => {
  it("reads covered, total, and percent for every metric of the whole project", () => {
    const { totals } = readCoverage(summary({ "src/a.ts": [3, 4] }), ROOT);
    expect(METRICS.map((metric) => totals[metric])).toEqual([
      { covered: 3, total: 4, percent: 75 },
      { covered: 3, total: 4, percent: 75 },
      { covered: 3, total: 4, percent: 75 },
      { covered: 3, total: 4, percent: 75 },
    ]);
  });

  it("names each file relative to the project and lists them in path order", () => {
    const { files } = readCoverage(summary({ "src/b.ts": [1, 1], "src/a.ts": [1, 1] }), ROOT);
    expect(files.map((file) => file.path)).toEqual(["src/a.ts", "src/b.ts"]);
  });

  it("works out the percent itself, rounded to two decimals", () => {
    const { totals } = readCoverage(summary({ "src/a.ts": [2, 3] }), ROOT);
    expect(totals.lines.percent).toBe(66.67);
  });

  it("treats a file with nothing to cover as fully covered", () => {
    const { totals } = readCoverage(summary({ "src/types.ts": [0, 0] }), ROOT);
    expect(totals.branches.percent).toBe(100);
  });

  it("refuses data that is not a coverage summary", () => {
    expect(() => readCoverage({ nope: true }, ROOT)).toThrow("not a coverage summary");
  });

  it.each([["text"], [null], [undefined], [7]])("refuses %s, which is not an object", (value) => {
    expect(() => readCoverage(value, ROOT)).toThrow("not a coverage summary");
  });
});

describe("incomplete", () => {
  it("lists the files with any metric below 100 percent", () => {
    const { files } = readCoverage(summary({ "src/a.ts": [4, 4], "src/b.ts": [3, 4] }), ROOT);
    expect(incomplete(files).map((file) => file.path)).toEqual(["src/b.ts"]);
  });

  it("lists nothing when everything is covered", () => {
    const { files } = readCoverage(summary({ "src/a.ts": [4, 4] }), ROOT);
    expect(incomplete(files)).toEqual([]);
  });
});

describe("groupByFolder", () => {
  it("adds up the files of each top-level source folder", () => {
    const { files } = readCoverage(
      summary({ "src/core/a.ts": [1, 2], "src/core/b.ts": [3, 4], "scripts/c.ts": [5, 5] }),
      ROOT,
    );
    const groups = groupByFolder(files);
    expect(groups.map(({ folder, measures }) => [folder, measures.lines])).toEqual([
      ["scripts", { covered: 5, total: 5, percent: 100 }],
      ["src/core", { covered: 4, total: 6, percent: 66.67 }],
    ]);
  });
});
