import { HandleHint } from "@src/app/account/handle/handle-hint";
import { describe, expect, it } from "vitest";

describe("HandleHint", () => {
  it("states the allowed handle length", () => {
    expect(HandleHint.STANDARD.text()).toBe(
      "Use 3 to 20 lowercase letters, numbers, or underscores.",
    );
  });
});
