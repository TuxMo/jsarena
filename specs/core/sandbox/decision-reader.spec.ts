import { DecisionReader } from "@src/core/sandbox/decision-reader";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

function invalid(detail: string) {
  return { kind: "invalid", diagnostic: { kind: "invalid-result", detail } };
}

describe("DecisionReader accepts", () => {
  it("a move in a compass direction", () => {
    expect(new DecisionReader('{"type":"move","direction":"east"}').decision()).toEqual({
      kind: "action",
      action: { type: "move", direction: "east" },
    });
  });

  it("an attack on a target ID", () => {
    expect(new DecisionReader('{"type":"attack","target":"ghost-1"}').decision()).toEqual({
      kind: "action",
      action: { type: "attack", target: "ghost-1" },
    });
  });

  it("a wait", () => {
    expect(new DecisionReader('{"type":"wait"}').decision()).toEqual({
      kind: "action",
      action: { type: "wait" },
    });
  });
});

describe("DecisionReader rejects", () => {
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
    expect(new DecisionReader(json).decision()).toEqual(invalid(detail));
  });
});

const directions = fc.constantFrom("north", "south", "east", "west");
const validActions = fc.oneof(
  directions.map((direction) => ({ type: "move", direction })),
  fc.stringMatching(/^[a-z0-9-]{1,64}$/).map((target) => ({ type: "attack", target })),
  fc.constant({ type: "wait" }),
);
const parses = (text: string) => {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
};
const allowedKeys = { move: ["direction", "type"], attack: ["target", "type"], wait: ["type"] };
describe("DecisionReader properties", () => {
  it("accepts every valid action unchanged", () => {
    fc.assert(
      fc.property(validActions, (action) => {
        expect(new DecisionReader(JSON.stringify(action)).decision()).toEqual({
          kind: "action",
          action,
        });
      }),
    );
  });
  it("rejects a valid action that carries any extra key", () => {
    fc.assert(
      fc.property(
        validActions,
        fc.stringMatching(/^x[a-z]{1,8}$/),
        fc.jsonValue(),
        (action, key, value) => {
          const padded = JSON.stringify({ ...action, [key]: value });
          expect(new DecisionReader(padded).decision()).toEqual(invalid("unexpected-key"));
        },
      ),
    );
  });
  it("passes on only an action with exactly the allowed keys, whatever the fields", () => {
    const loose = fc.record(
      {
        type: fc.oneof(fc.constantFrom("move", "attack", "wait"), fc.jsonValue()),
        direction: fc.oneof(directions, fc.jsonValue()),
        target: fc.oneof(fc.constant("ghost"), fc.jsonValue()),
        speed: fc.jsonValue(),
      },
      { requiredKeys: [] },
    );
    fc.assert(
      fc.property(loose, (candidate) => {
        const decision = new DecisionReader(JSON.stringify(candidate)).decision();
        if (decision.kind !== "action") {
          return;
        }
        const { action } = decision as { action: { type: keyof typeof allowedKeys } };
        expect(Object.keys(action).sort()).toEqual(allowedKeys[action.type]);
      }),
    );
  });
  it("never throws and always reports invalid for text that is not JSON", () => {
    fc.assert(
      fc.property(
        fc.string().filter((text) => !parses(text)),
        (text) => {
          expect(new DecisionReader(text).decision()).toEqual(invalid("not-json"));
        },
      ),
    );
  });
});
