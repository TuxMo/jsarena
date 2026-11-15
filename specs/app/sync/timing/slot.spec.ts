import { Slot } from "@src/app/sync/timing/slot";
import { describe, expect, it } from "vitest";

describe("Slot", () => {
  it("starts empty", () => {
    expect(new Slot().isHeld()).toBe(false);
  });

  it("holds a cancel until it is released, and cancels once", () => {
    const slot = new Slot();
    const cancelled: string[] = [];
    slot.hold(() => cancelled.push("first"));
    const held = slot.isHeld();
    slot.release();
    slot.release();
    expect([held, slot.isHeld(), cancelled]).toEqual([true, false, ["first"]]);
  });

  it("cancels what it held before when it takes something new", () => {
    const slot = new Slot();
    const cancelled: string[] = [];
    slot.hold(() => cancelled.push("first"));
    slot.hold(() => cancelled.push("second"));
    expect(cancelled).toEqual(["first"]);
  });

  it("lets go without cancelling when the held timer has already fired", () => {
    const slot = new Slot();
    const cancelled: string[] = [];
    slot.hold(() => cancelled.push("first"));
    slot.forget();
    slot.release();
    expect([slot.isHeld(), cancelled]).toEqual([false, []]);
  });
});
