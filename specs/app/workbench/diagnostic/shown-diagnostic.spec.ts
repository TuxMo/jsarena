import { ShownDiagnostic } from "@src/app/workbench/diagnostic/shown-diagnostic";
import { type Diagnostic, DiagnosticKind } from "@src/core/contracts/decision";
import { describe, expect, it } from "vitest";

const TIMEOUT: Diagnostic = { kind: DiagnosticKind.TIMEOUT.name, detail: "250" };

describe("ShownDiagnostic.problem", () => {
  it("marks the line a diagnostic points at", () => {
    const diagnostic = { kind: DiagnosticKind.RUNTIME_ERROR.name, detail: "TypeError: x", line: 3 };
    expect(new ShownDiagnostic(diagnostic).problem()).toEqual({ line: 3, message: "TypeError: x" });
  });

  it("marks no line when the diagnostic has none", () => {
    expect(new ShownDiagnostic(TIMEOUT).problem()).toBeUndefined();
  });

  it("marks no line when there is no diagnostic", () => {
    expect(new ShownDiagnostic(undefined).problem()).toBeUndefined();
  });
});
