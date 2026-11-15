import { Choice } from "@src/features/ranked/setup/choice/choice";
import { describe, expect, it } from "vitest";

const ITEMS = [{ id: "one" }, { id: "two" }];

describe("Choice", () => {
  it("selects the first item until one is chosen", () => {
    expect(new Choice(ITEMS, undefined).selected()).toEqual({ id: "one" });
  });

  it("selects the chosen item", () => {
    expect(new Choice(ITEMS, "two").selected()).toEqual({ id: "two" });
  });

  it("falls back to the first item when the chosen one is gone", () => {
    expect(new Choice(ITEMS, "gone").selected()).toEqual({ id: "one" });
  });

  it("selects nothing when there are no items", () => {
    expect(new Choice([], undefined).selected()).toBeUndefined();
  });
});
