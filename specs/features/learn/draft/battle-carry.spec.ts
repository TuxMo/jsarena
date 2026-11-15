import { FirstUse } from "@src/features/learn/draft/battle-carry";
import { describe, expect, it } from "vitest";

describe("FirstUse", () => {
  it("is claimed by the first caller only", () => {
    const first = new FirstUse({ current: false });
    expect([first.claim(), first.claim()]).toEqual([true, false]);
  });
});
