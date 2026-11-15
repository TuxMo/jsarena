import { HandleTarget } from "@src/server/moderation/reports/handle-target";
import { ItemTarget } from "@src/server/moderation/reports/item-target";
import { ReportTargets } from "@src/server/moderation/reports/targets";
import { ApiError } from "@src/server/problems/api-error";
import { describe, expect, it } from "vitest";

describe("ReportTargets", () => {
  it("builds an item target for the item kind", () => {
    expect(ReportTargets.STANDARD.targetFor("item", "bot-1")).toBeInstanceOf(ItemTarget);
  });
  it("builds a handle target for the handle kind", () => {
    expect(ReportTargets.STANDARD.targetFor("handle", "ada")).toBeInstanceOf(HandleTarget);
  });
  it("refuses an unknown kind as an unsupported target", () => {
    const refuse = () => ReportTargets.STANDARD.targetFor("comment", "c-1");
    expect(refuse).toThrow(ApiError);
    expect(refuse).toThrow("report.unsupported-target");
  });
  it("names the owner of a reported item as the account", () => {
    expect(ReportTargets.STANDARD.accountOf("item", "bot-1", "author")).toBe("author");
  });
  it("names the reported handle's own account as the account", () => {
    expect(ReportTargets.STANDARD.accountOf("handle", "ada", null)).toBe("ada");
  });
});
