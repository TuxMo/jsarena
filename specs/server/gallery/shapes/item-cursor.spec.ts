import { ItemCursor, ItemCursorShape } from "@src/server/gallery/shapes/item-cursor";
import { describe, expect, it } from "vitest";

const CREATED_AT = 1_700_000_000_000;
const LONG_IDENTIFIER = "x".repeat(65);
describe("ItemCursor", () => {
  it("writes the creation instant and the item id as text", () => {
    expect(ItemCursor.at(new Date(CREATED_AT), "bot-1").text()).toBe(`${CREATED_AT}.bot-1`);
  });
  it("reads the creation instant and the item id back from its text", () => {
    const cursor = new ItemCursorShape().parse(`${CREATED_AT}.bot-1`).value();
    expect([cursor.createdAt().getTime(), cursor.id()]).toEqual([CREATED_AT, "bot-1"]);
  });
});
describe("ItemCursorShape", () => {
  it.each([
    ["text without a separator", "nonsense"],
    ["a creation instant that is not a number", "abc.bot-1"],
    ["an id longer than an identifier", `${CREATED_AT}.${LONG_IDENTIFIER}`],
    ["a value that is not text", 42],
  ])("rejects %s", (_name, candidate) => {
    expect(new ItemCursorShape().parse(candidate).isAccepted()).toBe(false);
  });
});
