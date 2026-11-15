import { ExecutionLimits } from "@src/core/sandbox/limits";
import { Invocation } from "@src/core/sandbox/quickjs/invocation";
import { describe, expect, it } from "vitest";

describe("Invocation outcome", () => {
  it.each([
    ["missing", { outcome: "missing" }],
    ["async", { outcome: "async" }],
    ["too-large", { outcome: "too-large" }],
    ["result", { outcome: "result" }],
    ['result:{"type":"wait"}', { outcome: "result", json: '{"type":"wait"}' }],
  ])("reads %s", (text, outcome) => {
    expect(new Invocation(text).outcome()).toEqual(outcome);
  });

  it.each([
    ["an unknown outcome", "constructor"],
    ["an inherited key", "__proto__"],
    ["a value that is not text", { outcome: "missing" }],
  ])("refuses %s", (_name, value) => {
    void _name;
    expect(new Invocation(value).outcome()).toBeUndefined();
  });
});

describe("Invocation decision", () => {
  it("turns a result into the action it names", () => {
    expect(new Invocation('result:{"type":"wait"}').decision(ExecutionLimits.DEFAULT)).toEqual({
      kind: "action",
      action: { type: "wait" },
    });
  });

  it("reports a strategy with no decide function", () => {
    expect(new Invocation("missing").decision(ExecutionLimits.DEFAULT)).toEqual({
      kind: "fault",
      diagnostic: { kind: "missing-entry", detail: "decide" },
    });
  });

  it("refuses an answer the prelude could not have given", () => {
    expect(new Invocation({ outcome: "missing" }).decision(ExecutionLimits.DEFAULT)).toEqual({
      kind: "fault",
      diagnostic: { kind: "invalid-response", detail: "decide" },
    });
  });
});
