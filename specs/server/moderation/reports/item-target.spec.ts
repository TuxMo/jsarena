import { ItemTarget } from "@src/server/moderation/reports/item-target";
import { describe, expect, it } from "vitest";

describe("ItemTarget.accountOf", () => {
  it("names the item owner when the item still exists", () => {
    expect(new ItemTarget("bot-1").accountOf("author")).toBe("author");
  });
  it("names the stored subject when the item row is gone", () => {
    expect(new ItemTarget("bot-1").accountOf(null)).toBe("bot-1");
  });
});
