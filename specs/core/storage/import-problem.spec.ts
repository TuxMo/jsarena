import { ImportProblem } from "@src/core/storage/import-problem";
import { describe, expect, it } from "vitest";

describe("ImportProblem", () => {
  it("names the problem the way the interface reports it", () => {
    expect(ImportProblem.NOT_A_STRATEGY.name).toBe("not-a-strategy");
  });
  it("equals only the same problem", () => {
    expect([
      ImportProblem.TOO_LARGE.equals(ImportProblem.TOO_LARGE),
      ImportProblem.TOO_LARGE.equals(ImportProblem.NOT_JSON),
    ]).toEqual([true, false]);
  });
});
