import { LessonListVisibility } from "@src/features/learn/navigation/lesson-list-visibility";
import { describe, expect, it } from "vitest";

describe("LessonListVisibility", () => {
  it("starts open on a wide screen and closed on a narrow one", () => {
    expect([
      LessonListVisibility.initially(false).isOpen(),
      LessonListVisibility.initially(true).isOpen(),
    ]).toEqual([true, false]);
  });
  it("flips between open and closed", () => {
    const open = LessonListVisibility.initially(false);
    expect([open.toggled().isOpen(), open.toggled().toggled().isOpen()]).toEqual([false, true]);
  });
});
