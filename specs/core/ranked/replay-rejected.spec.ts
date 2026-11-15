import { ReplayProblem } from "@src/core/problems/code";
import { ReplayRejected } from "@src/core/ranked/replay-rejected";
import { describe, expect, it } from "vitest";

describe("ReplayRejected.isExpiry", () => {
  it("recognizes the rejection of an expired challenge", () => {
    expect(new ReplayRejected(ReplayProblem.EXPIRED).isExpiry()).toBe(true);
  });
  it("refuses any other rejection", () => {
    expect(new ReplayRejected(ReplayProblem.SEED_USED).isExpiry()).toBe(false);
  });
});
