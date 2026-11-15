import { InvalidKey } from "@src/core/versions/invalid-key";
import { ProgressKey, ProgressKeyShape } from "@src/core/versions/progress-key";
import { describe, expect, it } from "vitest";

describe("ProgressKey", () => {
  it("builds the progress key per lesson version", () => {
    expect(ProgressKey.of({ id: "blind-hunter", version: 2 }).value()).toBe(
      "progress:blind-hunter@2",
    );
  });
});
describe("ProgressKey.parse", () => {
  it("reads the lesson reference of a well-formed key", () => {
    expect(ProgressKey.parse("progress:blind-hunter@2").reference()).toBe("blind-hunter@2");
  });
  it("rejects text that is not a progress key", () => {
    expect(() => ProgressKey.parse("learn:blind-hunter:javascript")).toThrow(InvalidKey);
  });
});
describe("ProgressKeyShape", () => {
  it("accepts the key of one lesson version", () => {
    expect(new ProgressKeyShape().parse("progress:lesson-1@2").isAccepted()).toBe(true);
  });
  it.each(["learn:variables:javascript", "battle:one", "progress:lesson-1", 3])(
    "rejects %j",
    (key) => {
      expect(new ProgressKeyShape().accepts(key)).toBe(false);
    },
  );
});
