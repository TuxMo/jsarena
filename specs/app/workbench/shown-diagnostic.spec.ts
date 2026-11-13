import { problemOf, shownDiagnostic } from "@src/app/workbench/shown-diagnostic";
import { DIAGNOSTIC_KINDS, type Diagnostic } from "@src/core/contracts/decision";
import { describe, expect, it } from "vitest";

const TIMEOUT: Diagnostic = { kind: DIAGNOSTIC_KINDS.timeout, detail: "250" };

describe("shownDiagnostic", () => {
  it("shows the diagnostic of a language the arena can run", () => {
    expect(shownDiagnostic("javascript", true, TIMEOUT)).toBe(TIMEOUT);
  });

  it("shows nothing when there is no diagnostic", () => {
    expect(shownDiagnostic("javascript", true, undefined)).toBeUndefined();
  });

  it("replaces any diagnostic with the unsupported language one when the arena cannot run it", () => {
    expect(shownDiagnostic("cobol", false, TIMEOUT)).toEqual({
      kind: DIAGNOSTIC_KINDS.unsupportedLanguage,
      detail: "cobol",
    });
  });
});

describe("problemOf", () => {
  it("marks the line a diagnostic points at", () => {
    const diagnostic = { kind: DIAGNOSTIC_KINDS.runtimeError, detail: "TypeError: x", line: 3 };
    expect(problemOf(diagnostic)).toEqual({ line: 3, message: "TypeError: x" });
  });

  it("marks no line when the diagnostic has none", () => {
    expect(problemOf(TIMEOUT)).toBeUndefined();
  });

  it("marks no line when there is no diagnostic", () => {
    expect(problemOf(undefined)).toBeUndefined();
  });
});
