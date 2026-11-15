import { ActionType, Direction, Directions } from "@src/core/contracts/action";
import { describe, expect, it } from "vitest";

describe("Directions", () => {
  it("lists the four compass names in clockwise order", () => {
    expect(Directions.ALL.names()).toEqual(["north", "east", "south", "west"]);
  });

  it.each(["north", "west"])("contains %s", (name) => {
    expect(Directions.ALL.contains(name)).toBe(true);
  });

  it.each(["up", "North", 3, undefined])("does not contain %j", (candidate) => {
    expect(Directions.ALL.contains(candidate)).toBe(false);
  });
});

describe("Directions offsets", () => {
  it.each([
    ["north", { x: 0, y: -1 }],
    ["east", { x: 1, y: 0 }],
    ["south", { x: 0, y: 1 }],
    ["west", { x: -1, y: 0 }],
  ] as const)("steps %s by %j", (name, offset) => {
    expect(Directions.ALL.offsetOf(name)).toEqual(offset);
  });
});
describe("Direction", () => {
  it("equals only the direction with the same name", () => {
    expect([
      Direction.NORTH.equals(Direction.NORTH),
      Direction.NORTH.equals(Direction.EAST),
    ]).toEqual([true, false]);
  });
});

describe("ActionType", () => {
  it("equals only the action type with the same name", () => {
    expect([
      ActionType.MOVE.equals(ActionType.MOVE),
      ActionType.MOVE.equals(ActionType.WAIT),
    ]).toEqual([true, false]);
  });
});
