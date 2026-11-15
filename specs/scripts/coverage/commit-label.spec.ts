import { describe, expect, it } from "vitest";
import { CommitLabel } from "../../../scripts/coverage/commit-label.ts";

describe("CommitLabel", () => {
  it("shortens a commit to its first seven characters", () => {
    expect(new CommitLabel("0123456789abcdef").text()).toBe("0123456");
  });
  it("is local when no commit is known", () => {
    expect(new CommitLabel(undefined).text()).toBe("local");
  });
  it("is local when the commit is empty", () => {
    expect(new CommitLabel("").text()).toBe("local");
  });
});
