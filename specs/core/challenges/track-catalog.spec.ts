import { TrackChallenges } from "@src/core/challenges/track-catalog";
import { TracksRegistry } from "@src/core/challenges/track-types";
import { Language } from "@src/core/contracts/strategy";
import { describe, expect, it } from "vitest";

const track = TracksRegistry.INSTANCE.find("js");
if (!track) {
  throw new Error("JavaScript track is missing");
}
const challenges = new TrackChallenges(track);
const lessons = challenges.all();
const first = lessons[0];
const second = lessons[1];
const last = lessons[lessons.length - 1];
if (!first || !second || !last) {
  throw new Error("JavaScript track has too few lessons");
}

describe("TrackChallenges", () => {
  it("lists and counts the lessons belonging to its track", () => {
    expect(challenges.count()).toBe(14);
    expect(challenges.find(first.id)).toBe(first);
  });

  it("does not find a lesson outside its track", () => {
    expect(challenges.find("blind-hunter")).toBeUndefined();
    expect(challenges.find(undefined)).toBeUndefined();
  });

  it("pairs a tracked lesson with its requested language variant", () => {
    const lesson = challenges.lesson(first.id, Language.JAVASCRIPT.name);
    expect(lesson?.challenge).toBe(first);
    expect(lesson?.track).toBe(track);
  });

  it("does not create a lesson for an unavailable language or unknown id", () => {
    expect(challenges.lesson(first.id, "unknown")).toBeUndefined();
    expect(challenges.lesson("missing", Language.JAVASCRIPT.name)).toBeUndefined();
  });

  it("numbers lessons and finds their neighbours", () => {
    expect(challenges.positionOf(second)).toBe(2);
    expect(challenges.before(second)).toBe(first);
    expect(challenges.after(first)).toBe(second);
  });

  it("stops navigation at the track boundaries", () => {
    expect(challenges.before(first)).toBeUndefined();
    expect(challenges.after(last)).toBeUndefined();
  });
});
