import { TurnDuration } from "@src/core/renderer/arena-renderer";
import { MotionOptions } from "@src/core/ui/replay/drawing";
import { describe, expect, it } from "vitest";

describe("MotionOptions", () => {
  it("animates with the default turn length unless motion is reduced", () => {
    expect(new MotionOptions(false, undefined).options()).toEqual({
      animate: true,
      durationMilliseconds: TurnDuration.DEFAULT.milliseconds(),
    });
  });

  it("stops animating when motion is reduced and keeps a given duration", () => {
    expect(new MotionOptions(true, 280).options()).toEqual({
      animate: false,
      durationMilliseconds: 280,
    });
  });
});
