import { GuestFile } from "@src/core/sandbox/quickjs/guest-files";
import { describe, expect, it } from "vitest";

describe("GuestFile", () => {
  it("names the strategy, prelude, and host files", () => {
    expect([GuestFile.STRATEGY.name, GuestFile.PRELUDE.name, GuestFile.HOST.name]).toEqual([
      "strategy.js",
      "jsarena-prelude.js",
      "jsarena-host.js",
    ]);
  });
  it("owns only its own file name", () => {
    expect([GuestFile.STRATEGY.owns("strategy.js"), GuestFile.STRATEGY.owns("other.js")]).toEqual([
      true,
      false,
    ]);
  });
});
