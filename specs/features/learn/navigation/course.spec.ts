import { Challenges } from "@src/core/challenges/catalog";
import { Course } from "@src/features/learn/navigation/course";
import { describe, expect, it } from "vitest";

const [first, second, third] = Challenges.ALL.all();
describe("Course", () => {
  it("counts every lesson of the standard course", () => {
    expect(Course.STANDARD.count()).toBe(Challenges.ALL.all().length);
  });
  it("numbers lessons from one", () => {
    expect(
      [first, third].map((lesson) => Course.STANDARD.positionOf(lesson as typeof first)),
    ).toEqual([1, 3]);
  });
  it("finds the lesson before and after another", () => {
    expect([
      Course.STANDARD.before(second as typeof first),
      Course.STANDARD.after(second as typeof first),
    ]).toEqual([first, third]);
  });
  it("has no lesson before the first or after the last", () => {
    expect([
      Course.STANDARD.before(first as typeof first),
      Course.STANDARD.after(third as typeof first),
    ]).toEqual([undefined, undefined]);
  });
  it("projects each lesson with its position", () => {
    expect(Course.STANDARD.lessons((lesson, position) => `${position}:${lesson.id}`)).toEqual(
      Challenges.ALL.all().map((lesson, index) => `${index + 1}:${lesson.id}`),
    );
  });
  it("keeps the lessons a test accepts and finds the first of them", () => {
    const later = (lesson: typeof first) => lesson.id !== first?.id;
    expect([Course.STANDARD.where(later).length, Course.STANDARD.firstWhere(later)]).toEqual([
      Challenges.ALL.all().length - 1,
      second,
    ]);
  });
});
