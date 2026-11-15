import {
  Lifecycle,
  Moderation,
  type ModerationName,
  Moderations,
  OwnerStatus,
} from "@src/core/visibility/facts";
import { describe, expect, it } from "vitest";

describe("Vocabulary", () => {
  it("finds the term carrying a name", () => {
    expect(Moderations.ALL.termNamed("hidden")).toBe(Moderation.HIDDEN);
  });
  it("refuses a name no term carries", () => {
    expect(() => Moderations.ALL.termNamed("gone" as ModerationName)).toThrow(RangeError);
  });
  it("answers the name of the term a candidate text matches", () => {
    expect(Moderations.ALL.require("hidden")).toBe("hidden");
  });
  it("refuses a candidate text no term carries", () => {
    expect(() => Moderations.ALL.require("gone")).toThrow(RangeError);
  });
  it("tells apart terms of different vocabularies that share a name", () => {
    expect(Lifecycle.ACTIVE.equals(OwnerStatus.ACTIVE)).toBe(false);
  });
});
