import { Challenges } from "@src/core/challenges/catalog";
import { Course } from "@src/features/learn/navigation/course";
import { describe, expect, it } from "vitest";

function allChallenges(): Challenges {
  return Challenges.createAll();
}

function challengeAt(index: number) {
  const challenge = allChallenges().all()[index];
  if (challenge === undefined) {
    throw new Error(`No challenge at ${index}`);
  }
  return challenge;
}

const first = challengeAt(0);
const second = challengeAt(1);
const third = challengeAt(2);
const last = challengeAt(allChallenges().all().length - 1);
describe("Course", () => {
  it("counts every lesson of the standard course", () => {
    expect(Course.STANDARD.count()).toBe(allChallenges().all().length);
  });
  it("numbers lessons from one", () => {
    expect([first, third].map((lesson) => Course.STANDARD.positionOf(lesson))).toEqual([1, 3]);
  });
  it("finds the lesson before and after another", () => {
    expect([Course.STANDARD.before(second), Course.STANDARD.after(second)]).toEqual([first, third]);
  });
  it("has no lesson before the first or after the last", () => {
    expect([Course.STANDARD.before(first), Course.STANDARD.after(last)]).toEqual([
      undefined,
      undefined,
    ]);
  });
  it("projects each lesson with its position", () => {
    expect(Course.STANDARD.lessons((lesson, position) => `${position}:${lesson.id}`)).toEqual(
      allChallenges()
        .all()
        .map((lesson, index) => `${index + 1}:${lesson.id}`),
    );
  });
  it("keeps the lessons a test accepts and finds the first of them", () => {
    const later = (lesson: typeof first) => lesson.id !== first?.id;
    expect([Course.STANDARD.where(later).length, Course.STANDARD.firstWhere(later)]).toEqual([
      allChallenges().all().length - 1,
      second,
    ]);
  });
});
