import { FAILED_EDGE, PASSED_CRYPT, specChallengeRun } from "@specs/helpers/game/lessons";
import { FinishedRun } from "@src/features/learn/run/finished-run";
import { LessonMemory, LessonRecall, RanSource } from "@src/features/learn/run/lesson-memory";
import { describe, expect, it, vi } from "vitest";

const run = specChallengeRun([PASSED_CRYPT, FAILED_EDGE]);
describe("RanSource", () => {
  it("is stale before anything ran", () => {
    expect(RanSource.NONE.isStale("return 1;")).toBe(true);
  });
  it("is stale once the code differs from what ran", () => {
    expect([RanSource.of("a").isStale("a"), RanSource.of("a").isStale("b")]).toEqual([false, true]);
  });
});
describe("LessonRecall", () => {
  it("keeps what ran when a fixture is chosen", () => {
    expect(LessonRecall.NONE.remembered("a").chosen(run, "crypt").isStale("a")).toBe(false);
  });
});
describe("LessonMemory", () => {
  it("selects the fixture the choice points at", () => {
    const memory = new LessonMemory(LessonRecall.NONE.chosen(run, "crypt"), vi.fn());
    expect(memory.selected(new FinishedRun(run))?.fixtureId).toBe("crypt");
  });
  it("records a new choice for the run", () => {
    const change = vi.fn();
    new LessonMemory(LessonRecall.NONE, change).select(run, "crypt");
    expect(change).toHaveBeenCalledWith(LessonRecall.NONE.chosen(run, "crypt"));
  });
  it("remembers the source that ran", () => {
    const change = vi.fn();
    new LessonMemory(LessonRecall.NONE, change).remember("return 1;");
    expect(change).toHaveBeenCalledWith(LessonRecall.NONE.remembered("return 1;"));
  });
});
