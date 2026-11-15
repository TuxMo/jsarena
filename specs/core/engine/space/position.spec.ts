import { Position } from "@src/core/engine/space/position";
import { describe, expect, it } from "vitest";

const origin = Position.of({ x: 2, y: 2 });
describe("Position stepped", () => {
  it("moves north by decreasing y", () => {
    expect(origin.stepped("north").coordinates()).toEqual({ x: 2, y: 1 });
  });
  it("moves east by increasing x", () => {
    expect(origin.stepped("east").coordinates()).toEqual({ x: 3, y: 2 });
  });
  it("moves south by increasing y", () => {
    expect(origin.stepped("south").coordinates()).toEqual({ x: 2, y: 3 });
  });
  it("moves west by decreasing x", () => {
    expect(origin.stepped("west").coordinates()).toEqual({ x: 1, y: 2 });
  });
});
describe("Position distanceTo", () => {
  it("adds the horizontal and vertical gaps", () => {
    expect(Position.of({ x: 1, y: 5 }).distanceTo(Position.of({ x: 4, y: 1 }))).toBe(7);
  });
  it("is zero for the same cell", () => {
    expect(Position.of({ x: 3, y: 3 }).distanceTo(Position.of({ x: 3, y: 3 }))).toBe(0);
  });
});
describe("Position equals", () => {
  it("matches identical coordinates", () => {
    expect(Position.of({ x: 1, y: 2 }).equals(Position.of({ x: 1, y: 2 }))).toBe(true);
  });
  it("distinguishes coordinates that differ on one axis", () => {
    expect(Position.of({ x: 1, y: 2 }).equals(Position.of({ x: 2, y: 2 }))).toBe(false);
  });
});
