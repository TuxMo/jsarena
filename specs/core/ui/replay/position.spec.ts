import { PlaybackSpeed, PlaybackSpeeds } from "@src/core/ui/replay/position";
import { describe, expect, it } from "vitest";

describe("PlaybackSpeed", () => {
  it("shortens the step delay and the animation as speed grows", () => {
    expect([
      PlaybackSpeed.NORMAL.stepDelay(),
      PlaybackSpeed.DOUBLE.stepDelay(),
      PlaybackSpeed.DOUBLE.animationMilliseconds(),
    ]).toEqual([700, 350, 280]);
  });
});

describe("PlaybackSpeeds", () => {
  it("offers normal, double, and quadruple speed", () => {
    expect(PlaybackSpeeds.ALL.multipliers()).toEqual([1, 2, 4]);
  });
});
