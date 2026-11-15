import { DraftKey, DraftKeyShape } from "@src/core/versions/draft-key";
import { InvalidKey } from "@src/core/versions/invalid-key";
import { describe, expect, it } from "vitest";

describe("DraftKey", () => {
  it("builds the learn key from lesson identifier and language", () => {
    expect(DraftKey.learn("blind-hunter", "javascript").value()).toBe(
      "learn:blind-hunter:javascript",
    );
  });

  it("builds the battle key from the draft identifier", () => {
    expect(DraftKey.battle("draft-1").value()).toBe("battle:draft-1");
  });
});
describe("DraftKey.parse", () => {
  it("returns the key for a well-formed learn key", () => {
    expect(DraftKey.parse("learn:blind-hunter:javascript").value()).toBe(
      "learn:blind-hunter:javascript",
    );
  });
  it("reads the kind of a parsed key", () => {
    expect(DraftKey.parse("battle:draft-1").kind()).toBe("battle");
  });
  it("reads the learn kind of a parsed learn key", () => {
    expect(DraftKey.parse("learn:blind-hunter:javascript").kind()).toBe("learn");
  });

  it("rejects text that is not a draft key", () => {
    expect(() => DraftKey.parse("progress:blind-hunter@1")).toThrow(InvalidKey);
  });
});

describe("DraftKeyShape", () => {
  it.each(["learn:variables:javascript", "battle:draft-1"])("accepts %j", (key) => {
    expect(new DraftKeyShape().accepts(key)).toBe(true);
  });

  it.each(["learn:one", "battle:", "progress:lesson-1@2", 7])("rejects %j", (key) => {
    expect(new DraftKeyShape().accepts(key)).toBe(false);
  });
});
