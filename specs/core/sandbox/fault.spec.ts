import { Fault, InvalidResult } from "@src/core/sandbox/fault";
import { describe, expect, it } from "vitest";

describe("Fault", () => {
  it("stops the monster with a diagnostic and no logs", () => {
    expect(Fault.of("timeout", "250").toResult()).toEqual({
      decision: { kind: "fault", diagnostic: { kind: "timeout", detail: "250" } },
      logs: [],
    });
  });
  it("keeps the line of the diagnostic it reports", () => {
    expect(
      new Fault({ kind: "runtime-error", detail: "TypeError: x", line: 3 }).toDecision(),
    ).toEqual({
      kind: "fault",
      diagnostic: { kind: "runtime-error", detail: "TypeError: x", line: 3 },
    });
  });
});
describe("InvalidResult", () => {
  it("rejects the turn's answer with its diagnostic", () => {
    expect(new InvalidResult({ kind: "invalid-result", detail: "no-result" }).toDecision()).toEqual(
      {
        kind: "invalid",
        diagnostic: { kind: "invalid-result", detail: "no-result" },
      },
    );
  });
});
