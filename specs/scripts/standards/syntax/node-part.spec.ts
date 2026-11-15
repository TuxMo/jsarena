import { describe, expect, it } from "vitest";
import { NodePart } from "../../../../scripts/standards/syntax/node-part.ts";

const raw = { type: "Identifier", start: 0, end: 1, name: "a" };
describe("NodePart", () => {
  it("reads its own key of a raw node", () => {
    expect(new NodePart("name").of(raw)).toBe("a");
  });
  it("reads nothing for a key the node lacks", () => {
    expect(NodePart.BODY.of(raw)).toBeUndefined();
  });
});
