import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { BudgetFile } from "../../../../scripts/size/budget/file.ts";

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
describe("BudgetFile", () => {
  it("reads the landing page limit in gzip bytes", () => {
    const budget = new BudgetFile(projectWith({ landingGzipBytes: 112640 }));
    expect(budget.check(0).limit).toBe(112640);
  });
  it("explains a missing budget file", () => {
    expect(() => new BudgetFile(projectWith(undefined)).check(0)).toThrow(
      "size-budget.json is missing",
    );
  });
  it.each([
    [{}],
    [{ landingGzipBytes: 0 }],
    [{ landingGzipBytes: -5 }],
    [{ landingGzipBytes: "x" }],
    [{ landingGzipBytes: 1.5 }],
  ])("refuses %j, which is not a positive whole number of bytes", (budget) => {
    expect(() => new BudgetFile(projectWith(budget)).check(0)).toThrow("positive whole number");
  });
});
