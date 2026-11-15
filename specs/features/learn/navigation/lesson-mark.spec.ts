import EN from "@src/core/ui/locale/en.json";
import { LessonMark } from "@src/features/learn/navigation/lesson-mark";
import { describe, expect, it } from "vitest";

describe("LessonMark", () => {
  it("shows a completed lesson as completed even when it is the current one", () => {
    expect(new LessonMark(true, true).text()).toBe(EN.learn.markCompleted);
  });
  it("marks the current lesson that is not completed", () => {
    expect(new LessonMark(true, false).text()).toBe(EN.learn.markCurrent);
  });
  it("leaves any other lesson open", () => {
    expect(new LessonMark(false, false).text()).toBe(EN.learn.markOpen);
  });
});
