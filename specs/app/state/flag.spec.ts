import { Flag, FlagControls } from "@src/app/state/flag";
import { describe, expect, it, vi } from "vitest";

describe("Flag", () => {
  it("is lowered or raised", () => {
    expect([Flag.LOWERED.isRaised(), Flag.RAISED.isRaised()]).toEqual([false, true]);
  });
});
describe("FlagControls", () => {
  it("reports the flag it was given", () => {
    expect([
      new FlagControls(Flag.LOWERED, vi.fn()).isRaised(),
      new FlagControls(Flag.RAISED, vi.fn()).isRaised(),
    ]).toEqual([false, true]);
  });
  it("asks for the raised flag when raised and the lowered flag when lowered", () => {
    const change = vi.fn();
    const controls = new FlagControls(Flag.LOWERED, change);
    controls.raise();
    controls.lower();
    expect(change.mock.calls).toEqual([[Flag.RAISED], [Flag.LOWERED]]);
  });
});
