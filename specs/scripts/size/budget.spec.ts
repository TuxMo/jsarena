import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkBudget, readBudget } from "../../../scripts/size/budget.ts";

let directory: string;

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

function projectWith(budget: unknown): string {
  directory = mkdtempSync(join(tmpdir(), "jsarena-budget-"));
  if (budget !== undefined) {
    writeFileSync(join(directory, "size-budget.json"), JSON.stringify(budget));
  }
  return directory;
}

describe("readBudget", () => {
  it("reads the landing page limit in gzip bytes", () => {
    expect(readBudget(projectWith({ landingGzipBytes: 112640 }))).toBe(112640);
  });

  it("explains a missing budget file", () => {
    expect(() => readBudget(projectWith(undefined))).toThrow("size-budget.json is missing");
  });

  it.each([
    [{}],
    [{ landingGzipBytes: 0 }],
    [{ landingGzipBytes: -5 }],
    [{ landingGzipBytes: "x" }],
    [{ landingGzipBytes: 1.5 }],
  ])("refuses %j, which is not a positive whole number of bytes", (budget) => {
    expect(() => readBudget(projectWith(budget))).toThrow("positive whole number");
  });
});

describe("checkBudget", () => {
  it("is within budget below the limit", () => {
    expect(checkBudget(90000, 100000)).toEqual({
      used: 90000,
      limit: 100000,
      within: true,
      percent: 90,
    });
  });

  it("is still within budget exactly at the limit", () => {
    expect(checkBudget(100000, 100000).within).toBe(true);
  });

  it("is over budget one byte past the limit", () => {
    expect(checkBudget(100001, 100000)).toMatchObject({ within: false, percent: 100 });
  });
});
