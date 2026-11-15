import { MotionPreference, MotionPreferences } from "@src/core/storage/settings";
import { describe, expect, it } from "vitest";

describe("MotionPreferences", () => {
  it("lists every choice in display order", () => {
    expect(MotionPreferences.ALL.names()).toEqual(["system", "reduced", "full"]);
  });
  it("finds a choice by name and nothing for an unknown one", () => {
    expect([MotionPreferences.ALL.find("full"), MotionPreferences.ALL.find("sideways")]).toEqual([
      "full",
      undefined,
    ]);
  });
  it("answers the preference with a given name", () => {
    expect(MotionPreferences.ALL.termNamed("reduced")).toBe(MotionPreference.REDUCED);
  });
  it("equals only the same preference", () => {
    expect([
      MotionPreference.FULL.equals(MotionPreference.FULL),
      MotionPreference.FULL.equals(MotionPreference.REDUCED),
    ]).toEqual([true, false]);
  });
});
describe("MotionPreference.isReduced", () => {
  it.each([
    [MotionPreference.SYSTEM, true, true],
    [MotionPreference.SYSTEM, false, false],
    [MotionPreference.REDUCED, false, true],
    [MotionPreference.FULL, true, false],
  ])("answers for %o when the system prefers reduced is %s", (preference, system, expected) => {
    expect(preference.isReduced(system)).toBe(expected);
  });
});
