import { faultResult } from "@src/core/sandbox/fault";
import { describe, expect, it } from "vitest";

describe("faultResult", () => {
  it("stops the monster with a diagnostic and no logs", () => {
    expect(faultResult("timeout", "250")).toEqual({
      decision: { kind: "fault", diagnostic: { kind: "timeout", detail: "250" } },
      logs: [],
    });
  });
});
