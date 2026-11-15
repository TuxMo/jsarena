import { Notice } from "@src/app/account/session/notice";
import { describe, expect, it } from "vitest";

describe("Notice", () => {
  it("shows nothing when there is no notice", () => {
    expect([Notice.none().text(), Notice.none().isShown()]).toEqual(["", false]);
  });

  it("shows its text", () => {
    expect([Notice.of("hello").text(), Notice.of("hello").isShown()]).toEqual(["hello", true]);
  });

  it("equals a notice with the same text", () => {
    expect([Notice.of("a").equals(Notice.of("a")), Notice.of("a").equals(Notice.none())]).toEqual([
      true,
      false,
    ]);
  });
});
