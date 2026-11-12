import { DEFAULT_LIMITS } from "@src/core/sandbox/limits";
import { invocationDecision, readInvocation } from "@src/core/sandbox/quickjs/invocation";
import { describe, expect, it } from "vitest";

describe("readInvocation", () => {
  it.each([
    ["missing", { outcome: "missing" }],
    ["async", { outcome: "async" }],
    ["too-large", { outcome: "too-large" }],
    ["result", { outcome: "result" }],
    ['result:{"type":"wait"}', { outcome: "result", json: '{"type":"wait"}' }],
  ])("reads %s", (text, outcome) => {
    expect(readInvocation(text)).toEqual(outcome);
  });

  it.each([
    ["an unknown outcome", "constructor"],
    ["an inherited key", "__proto__"],
    ["a value that is not text", { outcome: "missing" }],
  ])("refuses %s", (_name, value) => {
    void _name;
    expect(readInvocation(value)).toBeUndefined();
  });
});

describe("invocationDecision", () => {
  it("turns a result into the action it names", () => {
    expect(invocationDecision('result:{"type":"wait"}', DEFAULT_LIMITS)).toEqual({
      kind: "action",
      action: { type: "wait" },
    });
  });

  it("reports a strategy with no decide function", () => {
    expect(invocationDecision("missing", DEFAULT_LIMITS)).toEqual({
      kind: "fault",
      diagnostic: { kind: "missing-entry", detail: "decide" },
    });
  });

  it("refuses an answer the prelude could not have given", () => {
    expect(invocationDecision({ outcome: "missing" }, DEFAULT_LIMITS)).toEqual({
      kind: "fault",
      diagnostic: { kind: "invalid-response", detail: "decide" },
    });
  });
});
