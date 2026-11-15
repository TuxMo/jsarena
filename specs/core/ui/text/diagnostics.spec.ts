import { DiagnosticKinds } from "@src/core/contracts/decision";
import { DiagnosticDescriber } from "@src/core/ui/text/diagnostics";
import { describe, expect, it } from "vitest";

describe("DiagnosticDescriber", () => {
  it.each(DiagnosticKinds.ALL.names())(
    "explains %s with a title, an explanation, and a recovery step",
    (kind) => {
      const text = new DiagnosticDescriber().describe({ kind, detail: "x" });
      expect([
        text.title.length > 0,
        text.explanation.length > 0,
        text.recovery.length > 0,
      ]).toEqual([true, true, true]);
    },
  );

  it("uses the specific problem as the recovery step for an invalid result", () => {
    expect(
      new DiagnosticDescriber().describe({ kind: "invalid-result", detail: "invalid-target" })
        .recovery,
    ).toBe("target must be the ID of an enemy, such as state.enemies[0].id.");
  });

  it("falls back to general advice for an unrecognized invalid-result detail", () => {
    expect(
      new DiagnosticDescriber().describe({ kind: "invalid-result", detail: "mystery" }).recovery,
    ).toBe('Return an object like { type: "wait" }.');
  });

  it("points to the line the problem was found on", () => {
    expect(
      new DiagnosticDescriber().describe({ kind: "runtime-error", detail: "TypeError: x", line: 7 })
        .location,
    ).toBe("Line 7");
  });

  it("explains a problem in language-neutral words when the language is unknown", () => {
    expect(
      new DiagnosticDescriber("python").describe({ kind: "syntax-error", detail: "x" }).explanation,
    ).toBe("The code has a syntax error, so nothing ran.");
  });

  it("uses a language's own words where it has them", () => {
    const text = new DiagnosticDescriber("javascript").describe({
      kind: "missing-entry",
      detail: "decide",
    });
    expect([text.title, text.recovery]).toEqual([
      "There is no decide function",
      'Add function decide(state) { return { type: "wait" }; } and build from there.',
    ]);
  });

  it("gives no location when the line is unknown", () => {
    expect(
      new DiagnosticDescriber().describe({ kind: "timeout", detail: "250" }).location,
    ).toBeUndefined();
  });
});
