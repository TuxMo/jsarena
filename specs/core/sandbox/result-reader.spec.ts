import { ExecutionLimits } from "@src/core/sandbox/limits";
import { LogMarker } from "@src/core/sandbox/log-book";
import { ResultReader } from "@src/core/sandbox/result-reader";
import { describe, expect, it } from "vitest";

const LIMITS = ExecutionLimits.DEFAULT.values();
const WAITED = { decision: { kind: "action", action: { type: "wait" } }, logs: [] };
const FAULTED = {
  decision: {
    kind: "fault",
    diagnostic: { kind: "runtime-error", detail: "TypeError: x", line: 3 },
  },
  logs: ["one", "two"],
};

describe("ResultReader accepts", () => {
  it.each([
    ["an action with no logs", WAITED],
    ["a fault with a line and logs", FAULTED],
    [
      "an invalid result",
      {
        decision: { kind: "invalid", diagnostic: { kind: "invalid-result", detail: "no-result" } },
        logs: [],
      },
    ],
    [
      "logs filled to the limit and then truncated",
      {
        ...WAITED,
        logs: [...Array.from({ length: LIMITS.logEntries }, () => "x"), LogMarker.TRUNCATED.text()],
      },
    ],
  ])("%s", (_name, value) => {
    void _name;
    expect(new ResultReader(ExecutionLimits.DEFAULT).read(value)).toEqual(value);
  });
});

describe("ResultReader rejects", () => {
  const diagnostic = (fields: object) => ({
    decision: { kind: "fault", diagnostic: { kind: "timeout", detail: "250", ...fields } },
    logs: [],
  });
  it.each([
    ["nothing", undefined],
    ["a result with extra fields", { ...WAITED, extra: true }],
    ["a missing decision", { logs: [] }],
    ["an unknown decision kind", { decision: { kind: "win" }, logs: [] }],
    [
      "an action with extra decision fields",
      { decision: { ...WAITED.decision, extra: 1 }, logs: [] },
    ],
    [
      "an action the arena does not accept",
      { decision: { kind: "action", action: { type: "teleport" } }, logs: [] },
    ],
    ["an unknown diagnostic kind", diagnostic({ kind: "victory" })],
    ["a diagnostic with extra fields", diagnostic({ secret: "x" })],
    ["a non-text detail", diagnostic({ detail: 7 })],
    ["an oversized detail", diagnostic({ detail: "x".repeat(LIMITS.diagnosticCharacters + 1) })],
    ["a line that is not a positive whole number", diagnostic({ line: 0 })],
    ["a line past the end of any allowed source", diagnostic({ line: LIMITS.sourceBytes + 2 })],
    [
      "a fault carrying a result problem",
      {
        decision: { kind: "fault", diagnostic: { kind: "invalid-result", detail: "no-result" } },
        logs: [],
      },
    ],
    [
      "an invalid action carrying a crash",
      { decision: { kind: "invalid", diagnostic: { kind: "timeout", detail: "250" } }, logs: [] },
    ],
    ["logs that are not a list", { ...WAITED, logs: "hello" }],
    ["logs that are not text", { ...WAITED, logs: [1] }],
    [
      "too many log lines",
      { ...WAITED, logs: Array.from({ length: LIMITS.logEntries + 2 }, () => "x") },
    ],
    ["too many log bytes", { ...WAITED, logs: ["x".repeat(LIMITS.logBytes + 1)] }],
  ])("%s", (_name, value) => {
    void _name;
    expect(new ResultReader(ExecutionLimits.DEFAULT).read(value)).toBeUndefined();
  });
});
