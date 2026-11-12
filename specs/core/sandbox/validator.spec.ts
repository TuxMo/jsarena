import { DEFAULT_LIMITS, LOG_TRUNCATION_MARKER } from "@src/core/sandbox/limits";
import { readDecision, readDecisionResult } from "@src/core/sandbox/validator";
import { describe, expect, it } from "vitest";

function invalid(detail: string) {
  return { kind: "invalid", diagnostic: { kind: "invalid-result", detail } };
}

describe("readDecision accepts", () => {
  it("a move in a compass direction", () => {
    expect(readDecision('{"type":"move","direction":"east"}')).toEqual({
      kind: "action",
      action: { type: "move", direction: "east" },
    });
  });

  it("an attack on a target ID", () => {
    expect(readDecision('{"type":"attack","target":"ghost-1"}')).toEqual({
      kind: "action",
      action: { type: "attack", target: "ghost-1" },
    });
  });

  it("a wait", () => {
    expect(readDecision('{"type":"wait"}')).toEqual({ kind: "action", action: { type: "wait" } });
  });
});

describe("readDecision rejects", () => {
  it.each([
    ["nothing returned", undefined, "no-result"],
    ["null", "null", "not-an-object"],
    ["an array", '[{"type":"wait"}]', "not-an-object"],
    ["a string", '"east"', "not-an-object"],
    ["a missing type", '{"direction":"east"}', "unknown-type"],
    ["an unknown type", '{"type":"teleport"}', "unknown-type"],
    ["a diagonal direction", '{"type":"move","direction":"northeast"}', "unknown-direction"],
    ["a missing direction", '{"type":"move"}', "unknown-direction"],
    ["a numeric target", '{"type":"attack","target":3}', "invalid-target"],
    ["an empty target", '{"type":"attack","target":""}', "invalid-target"],
    ["an overlong target", `{"type":"attack","target":"${"x".repeat(65)}"}`, "invalid-target"],
    ["an extra key on a move", '{"type":"move","direction":"east","speed":2}', "unexpected-key"],
    ["an extra key on a wait", '{"type":"wait","target":"ghost"}', "unexpected-key"],
    ["text that is not JSON", "{type:wait}", "not-json"],
  ])("%s", (_description, json, detail) => {
    void _description;
    expect(readDecision(json)).toEqual(invalid(detail));
  });
});

const WAITED = { decision: { kind: "action", action: { type: "wait" } }, logs: [] };
const FAULTED = {
  decision: {
    kind: "fault",
    diagnostic: { kind: "runtime-error", detail: "TypeError: x", line: 3 },
  },
  logs: ["one", "two"],
};

describe("readDecisionResult accepts", () => {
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
        logs: [
          ...Array.from({ length: DEFAULT_LIMITS.logEntries }, () => "x"),
          LOG_TRUNCATION_MARKER,
        ],
      },
    ],
  ])("%s", (_name, value) => {
    void _name;
    expect(readDecisionResult(value, DEFAULT_LIMITS)).toEqual(value);
  });
});

describe("readDecisionResult rejects", () => {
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
    [
      "an oversized detail",
      diagnostic({ detail: "x".repeat(DEFAULT_LIMITS.diagnosticCharacters + 1) }),
    ],
    ["a line that is not a positive whole number", diagnostic({ line: 0 })],
    [
      "a line past the end of any allowed source",
      diagnostic({ line: DEFAULT_LIMITS.sourceBytes + 2 }),
    ],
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
      { ...WAITED, logs: Array.from({ length: DEFAULT_LIMITS.logEntries + 2 }, () => "x") },
    ],
    ["too many log bytes", { ...WAITED, logs: ["x".repeat(DEFAULT_LIMITS.logBytes + 1)] }],
  ])("%s", (_name, value) => {
    void _name;
    expect(readDecisionResult(value, DEFAULT_LIMITS)).toBeUndefined();
  });
});
