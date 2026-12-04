import { OnlineNavigation } from "@src/app/shell/navigation/online-navigation";
import { describe, expect, it } from "vitest";

describe("OnlineNavigation", () => {
  it("shows online links only when explicitly enabled", () => {
    expect(OnlineNavigation.from("development", "enabled").isVisible()).toBe(true);
    expect(OnlineNavigation.from("development", undefined).isVisible()).toBe(false);
  });
  it("keeps online links out of production even when the flag is set", () => {
    expect(OnlineNavigation.from("production", "enabled").isVisible()).toBe(false);
  });
});
