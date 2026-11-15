import { Diagnosis } from "@src/app/workbench/diagnostic/diagnosis";
import { type Diagnostic, DiagnosticKind } from "@src/core/contracts/decision";
import { describe, expect, it } from "vitest";

const TIMEOUT: Diagnostic = { kind: DiagnosticKind.TIMEOUT.name, detail: "250" };
describe("Diagnosis.of", () => {
  it("shows the diagnostic of a language the arena can run", () => {
    expect(Diagnosis.of("javascript", true, TIMEOUT).diagnostic()).toBe(TIMEOUT);
  });
  it("shows nothing when there is no diagnostic", () => {
    expect(Diagnosis.of("javascript", true, undefined).diagnostic()).toBeUndefined();
  });
  it("replaces any diagnostic with the unsupported language one when the arena cannot run it", () => {
    expect(Diagnosis.of("cobol", false, TIMEOUT).diagnostic()).toEqual({
      kind: DiagnosticKind.UNSUPPORTED_LANGUAGE.name,
      detail: "cobol",
    });
  });
  it("tells whether the arena can run the strategy", () => {
    expect([
      Diagnosis.of("javascript", true, undefined).isRunnable(),
      Diagnosis.of("cobol", false, undefined).isRunnable(),
    ]).toEqual([true, false]);
  });
});
