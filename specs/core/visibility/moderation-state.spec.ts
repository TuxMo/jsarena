import { type ModerationState, StoredModeration } from "@src/core/visibility/moderation-state";
import { describe, expect, it } from "vitest";

const persisted = (state: ModerationState) => state.persisted();
describe("ModerationState", () => {
  it("hides a visible item for the neutral reported reason", () => {
    expect(persisted(StoredModeration.visible().state().report())).toEqual({
      moderation: "hidden",
      moderationReason: "reported",
    });
  });
  it.each([
    ["hidden", "reported"],
    ["taken_down", "abuse"],
  ] as const)("keeps a %s item as it is when reported", (moderation, reason) => {
    const state = new StoredModeration(moderation, reason).state();
    expect(persisted(state.report())).toEqual({ moderation, moderationReason: reason });
  });
  it.each(["visible", "hidden", "taken_down"] as const)("takes down a %s item", (moderation) => {
    const state = new StoredModeration(moderation, null).state();
    expect(persisted(state.takeDown("abuse"))).toEqual({
      moderation: "taken_down",
      moderationReason: "abuse",
    });
  });
  it.each(["visible", "hidden", "taken_down"] as const)("restores a %s item", (moderation) => {
    const state = new StoredModeration(moderation, "abuse").state();
    expect(persisted(state.restore())).toEqual({ moderation: "visible", moderationReason: null });
  });
  it("refuses a stored label it does not know", () => {
    expect(() => new StoredModeration("gone" as "hidden", null).state()).toThrow(RangeError);
  });
  it("names its stored label", () => {
    expect(new StoredModeration("hidden", "reported").state().label()).toBe("hidden");
  });
});
