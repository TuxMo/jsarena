import { Challenges } from "@src/core/challenges/catalog";
import { CourseProgress } from "@src/features/learn/navigation/course-progress";
import { describe, expect, it } from "vitest";

const [first, second] = Challenges.ALL.all();
const FIRST_DONE = new Set(["wandering-skeleton@1:javascript"]);
const ALL_DONE = new Set([
  "wandering-skeleton@1:javascript",
  "endless-patrol@1:javascript",
  "blind-hunter@1:javascript",
]);

describe("CourseProgress", () => {
  it("knows which lessons are completed in the player's language", () => {
    const progress = new CourseProgress(FIRST_DONE);
    expect([progress.isDone(first), progress.isDone(second as typeof first)]).toEqual([
      true,
      false,
    ]);
  });

  it("does not count a lesson completed only in another language", () => {
    const progress = new CourseProgress(new Set(["wandering-skeleton@1:python"]));
    expect(progress.isDone(first)).toBe(false);
  });

  it("counts the completed lessons", () => {
    expect(new CourseProgress(FIRST_DONE).doneCount()).toBe(1);
  });

  it("continues with the first lesson not completed yet", () => {
    expect(new CourseProgress(FIRST_DONE).next()?.id).toBe("endless-patrol");
  });

  it("starts with the first lesson when nothing is completed", () => {
    expect(new CourseProgress(new Set()).next()?.id).toBe("wandering-skeleton");
  });

  it("has nothing next once every lesson is completed", () => {
    expect(new CourseProgress(ALL_DONE).next()).toBeUndefined();
  });

  it("counts a lesson that just passed as completed", () => {
    expect(new CourseProgress(new Set()).withPassed(first.id).isDone(first)).toBe(true);
  });
});
