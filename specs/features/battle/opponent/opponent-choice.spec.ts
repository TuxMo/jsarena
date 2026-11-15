import { Opponents } from "@src/core/opponents/roster";
import { OpponentControls } from "@src/features/battle/opponent/opponent-choice";
import { describe, expect, it, vi } from "vitest";

const initial = () => new OpponentControls(Opponents.ROSTER.default(), vi.fn());
describe("OpponentControls", () => {
  it("starts with the default opponent", () => {
    expect(initial().selected().id).toBe("chaser");
  });
  it("selects the opponent the player chose", () => {
    const change = vi.fn();
    new OpponentControls(Opponents.ROSTER.default(), change).picker(false).onChoose("patrol");
    expect(change.mock.calls[0]?.[0].id).toBe("patrol");
  });
  it("names the selected opponent's identifier for the picker", () => {
    const patrol = new OpponentControls(Opponents.ROSTER.picked("patrol"), vi.fn());
    expect(patrol.picker(false).selectedId).toBe("patrol");
  });
});
