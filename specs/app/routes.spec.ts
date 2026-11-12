import { battlePath, lessonPath } from "@src/app/routes";
import { describe, expect, it } from "vitest";

describe("routes", () => {
  it("links to a lesson by its ID", () => {
    expect(lessonPath("blind-hunter")).toBe("/learn/blind-hunter");
  });

  it("links to a battle draft and the lesson it came from", () => {
    expect(battlePath({ draftId: "abc", fromLessonId: "endless-patrol" })).toBe(
      "/battle?draft=abc&from=endless-patrol",
    );
  });

  it("encodes values that are not safe in a URL", () => {
    expect(battlePath({ draftId: "a b", fromLessonId: "x&y" })).toBe(
      "/battle?draft=a+b&from=x%26y",
    );
  });
});
