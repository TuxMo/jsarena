import { manhattanDistance, samePosition, step } from "@src/core/engine/space/position";
import { describe, expect, it } from "vitest";

describe("step", () => {
  it("moves north by decreasing y", () => {
    expect(step({ x: 2, y: 2 }, "north")).toEqual({ x: 2, y: 1 });
  });

  it("moves east by increasing x", () => {
    expect(step({ x: 2, y: 2 }, "east")).toEqual({ x: 3, y: 2 });
  });

  it("moves south by increasing y", () => {
    expect(step({ x: 2, y: 2 }, "south")).toEqual({ x: 2, y: 3 });
  });

  it("moves west by decreasing x", () => {
    expect(step({ x: 2, y: 2 }, "west")).toEqual({ x: 1, y: 2 });
  });
});

describe("manhattanDistance", () => {
  it("adds the horizontal and vertical gaps", () => {
    expect(manhattanDistance({ x: 1, y: 5 }, { x: 4, y: 1 })).toBe(7);
  });

  it("is zero for the same cell", () => {
    expect(manhattanDistance({ x: 3, y: 3 }, { x: 3, y: 3 })).toBe(0);
  });
});

describe("samePosition", () => {
  it("matches identical coordinates", () => {
    expect(samePosition({ x: 1, y: 2 }, { x: 1, y: 2 })).toBe(true);
  });

  it("distinguishes coordinates that differ on one axis", () => {
    expect(samePosition({ x: 1, y: 2 }, { x: 2, y: 2 })).toBe(false);
  });
});
