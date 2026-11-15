import { describe, expect, it } from "vitest";
import { RawValue } from "../../../../scripts/standards/syntax/raw-value.ts";

const node = { type: "Identifier", start: 0, end: 1 };

describe("RawValue", () => {
  it("yields a single node as a one-item list", () => {
    expect(new RawValue(node).nodes()).toEqual([node]);
  });

  it("yields the nodes of a list and skips everything else", () => {
    expect(new RawValue([node, null, 3, { pattern: "x" }]).nodes()).toEqual([node]);
  });

  it("yields nothing for null, text, and an object without a type", () => {
    expect(new RawValue(null).nodes()).toEqual([]);
    expect(new RawValue("text").nodes()).toEqual([]);
    expect(new RawValue({ pattern: "x" }).nodes()).toEqual([]);
  });
});
