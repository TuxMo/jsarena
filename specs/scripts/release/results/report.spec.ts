import { describe, expect, it } from "vitest";
import { ReleaseReport } from "../../../../scripts/release/results/report.ts";
import { CheckResult } from "../../../../scripts/release/results/result.ts";

describe("ReleaseReport", () => {
  it("prints one line per result followed by the reminders", () => {
    const report = new ReleaseReport([CheckResult.passed("secrets", "No tracked secrets found")]);
    expect(report.lines()[0]).toBe("PASS  secrets  No tracked secrets found");
  });
  it("ends its text with a newline and exits cleanly when every result passed", () => {
    const report = new ReleaseReport([CheckResult.passed("routes", "ok")]);
    expect([report.text().endsWith("\n"), report.exitCode()]).toEqual([true, 0]);
  });
  it("exits with a failure when any result failed", () => {
    const report = new ReleaseReport([
      CheckResult.passed("routes", "ok"),
      CheckResult.failed("secrets", ".env"),
    ]);
    expect([report.passed(), report.exitCode(), report.lines()[1]]).toEqual([
      false,
      1,
      "FAIL  secrets  .env",
    ]);
  });
});
