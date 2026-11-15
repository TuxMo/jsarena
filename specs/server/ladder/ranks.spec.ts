import { LadderRanks } from "@src/server/ladder/ranks";
import { describe, expect, it } from "vitest";

describe("LadderRanks", () => {
  it("answers the rank of a ranked item", () => {
    expect(new LadderRanks([{ itemId: "a", rank: 3 }]).of("a")).toBe(3);
  });

  it("answers null for an item that is not on the ladder", () => {
    expect(new LadderRanks([{ itemId: "a", rank: 3 }]).of("b")).toBeNull();
  });
});
