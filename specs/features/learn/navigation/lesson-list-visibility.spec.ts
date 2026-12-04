import { LessonListVisibility } from "@src/features/learn/navigation/lesson-list-visibility";
import { describe, expect, it } from "vitest";

describe("LessonListVisibility", () => {
  it("starts closed", () => {
    expect(LessonListVisibility.initially().isOpen()).toBe(false);
  });
  it("flips between open and closed", () => {
    const closed = LessonListVisibility.initially();
    expect([closed.toggled().isOpen(), closed.toggled().toggled().isOpen()]).toEqual([true, false]);
  });
});
