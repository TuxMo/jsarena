import { realSandbox } from "@specs/helpers/platform/sandbox";
import { CHALLENGES, findChallenge, findLesson, variantFor } from "@src/core/challenges/catalog";
import { evaluateChallenge } from "@src/core/challenges/evaluate";
import type { Challenge, LessonVariant } from "@src/core/challenges/types";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

let runtime: StrategyRuntime;

beforeAll(async () => {
  runtime = await realSandbox();
});

const appearance = { seed: 3, generatorVersion: 1 };

function evaluate(challenge: Challenge, variant: LessonVariant, source: string) {
  return evaluateChallenge(
    { challenge, strategy: { language: variant.language, source }, appearance },
    runtime,
  );
}

const EXPECTED_STARTER_FAILURES: Readonly<Record<string, string>> = {
  "wandering-skeleton": "stepped-on-trap",
  "endless-patrol": "faulted",
  "blind-hunter": "attack-rejected",
};

const VARIANTS = CHALLENGES.flatMap((challenge) =>
  challenge.variants.map(
    (variant) => [`${challenge.id} in ${variant.language}`, challenge, variant] as const,
  ),
);

describe("challenge catalog", () => {
  it("offers three lessons in order", () => {
    expect(CHALLENGES.map((challenge) => challenge.id)).toEqual([
      "wandering-skeleton",
      "endless-patrol",
      "blind-hunter",
    ]);
  });

  it("finds a lesson by ID", () => {
    expect(findChallenge("blind-hunter")?.title).toBe("The Blind Hunter");
  });

  it("finds nothing for an unknown ID", () => {
    expect(findChallenge("missing")).toBeUndefined();
  });

  it("finds a lesson's variant for a language", () => {
    expect(variantFor(CHALLENGES[0] as Challenge, "javascript")?.language).toBe("javascript");
  });

  it("finds no variant for a language the lesson has not been written in", () => {
    expect(variantFor(CHALLENGES[0] as Challenge, "python")).toBeUndefined();
  });

  it("finds a lesson together with its variant for a language", () => {
    const found = findLesson(CHALLENGES, "endless-patrol", "javascript");
    expect([found?.challenge.id, found?.variant.language]).toEqual([
      "endless-patrol",
      "javascript",
    ]);
  });
  it("finds no lesson without an ID", () => {
    expect(findLesson(CHALLENGES, undefined, "javascript")).toBeUndefined();
  });
  it("finds no lesson for an unknown ID", () => {
    expect(findLesson(CHALLENGES, "missing", "javascript")).toBeUndefined();
  });
  it("finds no lesson that has not been written in the language", () => {
    const javascriptOnly = CHALLENGES[0] as Challenge;
    expect(findLesson([javascriptOnly], javascriptOnly.id, "python")).toBeUndefined();
  });
  it("gives every lesson at least two fixtures, each with its own ID", () => {
    expect(
      CHALLENGES.map((challenge) => {
        const ids = challenge.fixtures.map((fixture) => fixture.id);
        return [challenge.id, ids.length >= 2, new Set(ids).size === ids.length];
      }),
    ).toEqual(CHALLENGES.map((challenge) => [challenge.id, true, true]));
  });

  it("never offers two variants of a lesson in the same language", () => {
    expect(
      CHALLENGES.map((challenge) => {
        const languages = challenge.variants.map((variant) => variant.language);
        return [challenge.id, new Set(languages).size === languages.length];
      }),
    ).toEqual(CHALLENGES.map((challenge) => [challenge.id, true]));
  });
});

describe.each(VARIANTS)("%s content", (_name, challenge, variant) => {
  it("is solved by its reference solution on every fixture", async () => {
    void _name;
    const run = await evaluate(challenge, variant, variant.solution);
    expect(
      run.results.filter((result) => !result.verdict.passed).map((result) => result.fixtureId),
    ).toEqual([]);
  });

  it("fails with its starter code on the displayed fixture for the intended reason", async () => {
    const run = await evaluate(challenge, variant, variant.starter);
    expect(run.results[0]?.verdict).toEqual({
      passed: false,
      reason: EXPECTED_STARTER_FAILURES[challenge.id],
    });
  });
});
