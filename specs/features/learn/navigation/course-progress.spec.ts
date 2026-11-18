import { Challenges } from "@src/core/challenges/catalog";
import { TrackChallenges } from "@src/core/challenges/track-catalog";
import { TracksRegistry } from "@src/core/challenges/track-types";
import { CourseProgress, TrackProgress } from "@src/features/learn/navigation/course-progress";
import { describe, expect, it } from "vitest";

function _allChallenges(): Challenges {
  return Challenges.createAll();
}

function challengeAt(index: number) {
  const challenge = Challenges.createAll().all()[index];
  if (challenge === undefined) {
    throw new Error(`No challenge at ${index}`);
  }
  return challenge;
}

const first = challengeAt(0);
const second = challengeAt(1);

const makeKey = (challengeId: string) => `${challengeId}@1:javascript`;

const FIRST_DONE = new Map<string, ReadonlySet<string>>([["js", new Set([makeKey(first.id)])]]);
const ALL_JS_DONE = new Map<string, ReadonlySet<string>>([
  [
    "js",
    new Set(
      Challenges.createAll()
        .all()
        .map((c) => makeKey(c.id)),
    ),
  ],
]);

describe("CourseProgress", () => {
  it("knows which lessons are completed in the player's language", () => {
    const progress = new CourseProgress(FIRST_DONE);
    expect([progress.isDone(first), progress.isDone(second)]).toEqual([true, false]);
  });

  it("does not count a lesson completed only in another language", () => {
    const progress = new CourseProgress(
      new Map([["js", new Set(["wandering-skeleton@1:python"])]]),
    );
    expect(progress.isDone(first)).toBe(false);
  });

  it("counts the completed lessons across all tracks", () => {
    expect(new CourseProgress(FIRST_DONE).doneCount()).toBe(1);
  });

  it("continues with the first lesson not completed yet in the js track", () => {
    expect(new CourseProgress(FIRST_DONE).forTrack("js").next()?.id).toBe(second.id);
  });

  it("starts with the first lesson when nothing is completed", () => {
    expect(new CourseProgress(new Map()).forTrack("js").next()?.id).toBe("wandering-skeleton");
  });

  it("has nothing next once every lesson is completed in js track", () => {
    expect(new CourseProgress(ALL_JS_DONE).forTrack("js").next()).toBeUndefined();
  });

  it("counts a lesson that just passed as completed", () => {
    expect(new CourseProgress(new Map()).withPassed(first.id).isDone(first)).toBe(true);
  });
});

describe("TrackProgress", () => {
  it("knows which lessons are completed in its track", () => {
    const progress = new TrackProgress("js", new Set([makeKey(first.id)]));
    expect([progress.isDone(first), progress.isDone(second)]).toEqual([true, false]);
  });

  it("counts completed lessons in its track", () => {
    expect(new TrackProgress("js", new Set([makeKey(first.id)])).doneCount()).toBe(1);
  });

  it("finds the next incomplete lesson in its track", () => {
    expect(new TrackProgress("js", new Set([makeKey(first.id)])).next()?.id).toBe(second.id);
  });

  it("returns undefined when all lessons in track are complete", () => {
    const jsTrack = TracksRegistry.INSTANCE.find("js");
    if (!jsTrack) {
      throw new Error("js track not found");
    }
    const jsChallenges = new TrackChallenges(jsTrack);
    const allKeys = new Set(jsChallenges.all().map((c) => makeKey(c.id)));
    expect(new TrackProgress("js", allKeys).next()).toBeUndefined();
  });

  it("reports total lessons in its track", () => {
    const jsTrack = TracksRegistry.INSTANCE.find("js");
    if (!jsTrack) {
      throw new Error("js track not found");
    }
    expect(new TrackProgress("js", new Set()).total()).toBe(new TrackChallenges(jsTrack).count());
  });
});
