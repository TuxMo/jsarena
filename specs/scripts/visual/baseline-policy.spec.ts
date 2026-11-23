import { describe, expect, it } from "vitest";
import { BaselineUpdatePolicy } from "../../../scripts/visual/baseline-policy.ts";

describe("BaselineUpdatePolicy", () => {
  it("allows ordinary visual checks in CI", () => {
    const policy = new BaselineUpdatePolicy({ CI: "true" }, ["playwright", "test"]);
    expect(() => policy.assert()).not.toThrow();
  });

  it("refuses baseline updates in CI", () => {
    const policy = new BaselineUpdatePolicy({ CI: "true" }, ["--update-snapshots"]);
    expect(() => policy.assert()).toThrow("Visual baselines cannot be updated in CI");
  });

  it("allows an intentional local baseline update", () => {
    const policy = new BaselineUpdatePolicy({}, ["--update-snapshots"]);
    expect(() => policy.assert()).not.toThrow();
  });
});
