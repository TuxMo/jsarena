import { LessonRecord } from "@src/core/challenges/lessons/record";
import { describe, expect, it } from "vitest";

const content = {
  id: "demo",
  version: 1,
  title: "Demo",
  concept: "c",
  goal: "g",
  fixtures: [],
  variants: [
    { language: "javascript", briefing: "b", hints: ["1", "2", "3"], explanation: "e" },
    { language: "python", briefing: "b2", hints: ["1", "2", "3"], explanation: "e2" },
  ],
};
describe("LessonRecord", () => {
  it("adds the guest code to every variant of the lesson", () => {
    const challenge = new LessonRecord(content, { starter: "s", solution: "o" }).challenge();
    expect(
      challenge.variants.map(({ language, starter, solution }) => [language, starter, solution]),
    ).toEqual([
      ["javascript", "s", "o"],
      ["python", "s", "o"],
    ]);
  });
  it("keeps the lesson's own fields", () => {
    const challenge = new LessonRecord(content, { starter: "s", solution: "o" }).challenge();
    expect([challenge.id, challenge.title]).toEqual(["demo", "Demo"]);
  });
});
