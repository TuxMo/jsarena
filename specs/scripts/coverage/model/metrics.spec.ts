import { describe, expect, it } from "vitest";
import { Metrics } from "../../../../scripts/coverage/model/metrics.ts";

describe("Metrics", () => {
  it("lists the four metrics in reading order", () => {
    expect(Metrics.standard().each((metric) => metric.label)).toEqual([
      "Statements",
      "Branches",
      "Functions",
      "Lines",
    ]);
  });
  it("reads a measure for each metric from raw counts", () => {
    const same = { covered: 1, total: 2 };
    const raw = { statements: same, branches: same, functions: same, lines: same };
    const measures = Metrics.standard().read(raw);
    expect(Metrics.standard().each((metric) => metric.percentIn(measures))).toEqual([
      "50%",
      "50%",
      "50%",
      "50%",
    ]);
  });
});
