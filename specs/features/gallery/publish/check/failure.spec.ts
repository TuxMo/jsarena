import { CheckFailure } from "@src/features/gallery/publish/check/failure";
import { describe, expect, it } from "vitest";

describe("CheckFailure", () => {
  it("tells the player a strategy that could not run was not published", () => {
    expect(CheckFailure.FAILED_TO_RUN.message()).toBe(
      "Your strategy could not run, so nothing was published. Fix the error and try again.",
    );
  });

  it("tells the player a strategy over a sandbox limit was not published", () => {
    expect(CheckFailure.OVER_LIMIT.message()).toContain("went over a sandbox limit");
  });

  it("tells the player an unaccepted action was not published", () => {
    expect(CheckFailure.INVALID_ACTION.message()).toContain("action the arena does not accept");
  });
});
