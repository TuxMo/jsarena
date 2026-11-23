import { realSandbox } from "@specs/helpers/platform/sandbox";
import { Challenges } from "@src/core/challenges/catalog";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import type { Challenge, LessonVariant } from "@src/core/challenges/types";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

let runtime: StrategyRuntime;

beforeAll(async () => {
  runtime = await realSandbox();
});

const appearance = {
  seed: 3,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};

function evaluate(challenge: Challenge, variant: LessonVariant, source: string) {
  return new ChallengeEvaluation(
    { challenge, strategy: { language: variant.language, source }, appearance },
    runtime,
  ).run();
}

function allChallenges(): Challenges {
  return Challenges.createAll();
}

const EXPECTED_STARTER_FAILURES: Readonly<Record<string, string>> = {
  "wandering-skeleton": "stepped-on-trap",
  "lexical-specter": "out-of-rounds",
  "ghost-of-zero": "stepped-on-trap",
  "abyss-stalker": "faulted",
  "slippery-slime": "out-of-rounds",
  "stringy-spider": "out-of-rounds",
  "nan-banshee": "stepped-on-trap",
  "loose-mummy": "stepped-on-trap",
  "half-hearted-homunculus": "stepped-on-trap",
  "alphabetic-ghoul": "attacked-bystander",
  "confused-collector": "targets-remaining",
  "mutating-mimic": "stepped-on-trap",
  "amnesiac-apparition": "stepped-on-trap",
  "de-morgans-poltergeist": "stepped-on-trap",
  "endless-patrol": "faulted",
  "resetting-replicant": "stepped-on-trap",
  "leaky-lich": "faulted",
  "blind-hunter": "attack-rejected",
  "diagonal-drifter": "attack-rejected",
  "reckless-berserker": "attacked-bystander",
  "wall-bumper": "out-of-rounds",
  "this-binding-phantom": "out-of-rounds",
  "prototype-wraith": "out-of-rounds",
  "bfs-banshee": "out-of-rounds",
  "dijkstra-phantom": "out-of-rounds",
  "a-star-wraith": "out-of-rounds",
  "multi-goal-revenant": "out-of-rounds",
  "minimax-imp": "out-of-rounds",
  "alpha-beta-shade": "out-of-rounds",
  "expectimax-phantom": "out-of-rounds",
  "memoized-wraith": "out-of-rounds",
  "mcts-lich": "out-of-rounds",
  "stateful-specter": "out-of-rounds",
  "modular-wraith": "out-of-rounds",
  "configurable-phantom": "out-of-rounds",
  "observable-revenant": "out-of-rounds",
  "profiling-banshee": "out-of-rounds",
  "learning-shade": "out-of-rounds",
  "memory-phantom": "out-of-rounds",
  "counter-pick-wraith": "out-of-rounds",
  "opening-book-phantom": "out-of-rounds",
  "endgame-tablebase-lich": "out-of-rounds",
  "time-manager-shade": "out-of-rounds",
  "tournament-phantom": "out-of-rounds",
};

const VARIANTS = allChallenges()
  .all()
  .flatMap((challenge) =>
    challenge.variants.map(
      (variant) => [`${challenge.id} in ${variant.language}`, challenge, variant] as const,
    ),
  );

describe("challenge catalog", () => {
  it("offers forty-four lessons in order across five wings", () => {
    expect(
      allChallenges()
        .all()
        .map((challenge) => challenge.id),
    ).toEqual([
      "wandering-skeleton",
      "lexical-specter",
      "ghost-of-zero",
      "abyss-stalker",
      "slippery-slime",
      "stringy-spider",
      "nan-banshee",
      "loose-mummy",
      "half-hearted-homunculus",
      "alphabetic-ghoul",
      "amnesiac-apparition",
      "confused-collector",
      "mutating-mimic",
      "de-morgans-poltergeist",
      "endless-patrol",
      "resetting-replicant",
      "leaky-lich",
      "blind-hunter",
      "diagonal-drifter",
      "reckless-berserker",
      "wall-bumper",
      "this-binding-phantom",
      "prototype-wraith",
      "bfs-banshee",
      "dijkstra-phantom",
      "a-star-wraith",
      "multi-goal-revenant",
      "minimax-imp",
      "alpha-beta-shade",
      "expectimax-phantom",
      "memoized-wraith",
      "mcts-lich",
      "stateful-specter",
      "modular-wraith",
      "configurable-phantom",
      "observable-revenant",
      "profiling-banshee",
      "learning-shade",
      "memory-phantom",
      "counter-pick-wraith",
      "opening-book-phantom",
      "endgame-tablebase-lich",
      "time-manager-shade",
      "tournament-phantom",
    ]);
  });

  it("finds a lesson by ID", () => {
    expect(allChallenges().find("blind-hunter")?.title).toBe("The Blind Hunter");
  });

  it("finds nothing for an unknown ID", () => {
    expect(allChallenges().find("missing")).toBeUndefined();
  });

  it("finds a lesson's variant for a language", () => {
    expect(
      allChallenges().variantFor(allChallenges().all()[0] as Challenge, "javascript")?.language,
    ).toBe("javascript");
  });

  it("finds no variant for a language the lesson has not been written in", () => {
    expect(
      allChallenges().variantFor(allChallenges().all()[0] as Challenge, "python"),
    ).toBeUndefined();
  });

  it("finds a lesson together with its variant for a language", () => {
    const found = allChallenges().lesson("endless-patrol", "javascript");
    expect([found?.challenge.id, found?.variant.language]).toEqual([
      "endless-patrol",
      "javascript",
    ]);
  });
  it("finds no lesson without an ID", () => {
    expect(allChallenges().lesson(undefined, "javascript")).toBeUndefined();
  });
  it("finds no lesson for an unknown ID", () => {
    expect(allChallenges().lesson("missing", "javascript")).toBeUndefined();
  });
  it("finds no lesson that has not been written in the language", () => {
    const javascriptOnly = allChallenges().all()[0] as Challenge;
    expect(allChallenges().lesson(javascriptOnly.id, "python")).toBeUndefined();
  });
  it("gives every lesson at least two fixtures, each with its own ID", () => {
    expect(
      allChallenges()
        .all()
        .map((challenge) => {
          const ids = challenge.fixtures.map((fixture) => fixture.id);
          return [challenge.id, ids.length >= 2, new Set(ids).size === ids.length];
        }),
    ).toEqual(
      allChallenges()
        .all()
        .map((challenge) => [challenge.id, true, true]),
    );
  });

  it("never offers two variants of a lesson in the same language", () => {
    expect(
      allChallenges()
        .all()
        .map((challenge) => {
          const languages = challenge.variants.map((variant) => variant.language);
          return [challenge.id, new Set(languages).size === languages.length];
        }),
    ).toEqual(
      allChallenges()
        .all()
        .map((challenge) => [challenge.id, true]),
    );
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
