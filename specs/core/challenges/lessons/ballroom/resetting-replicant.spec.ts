import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { ResettingReplicant } from "@src/core/challenges/lessons/ballroom/resetting-replicant";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const replicant = new ResettingReplicant().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(replicant);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: replicant,
      strategy: javascript(source),
      appearance: {
        seed: 1,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      },
    },
    runtime,
  ).run();
}

async function verdictsFor(source: string) {
  const run = await attempt(source);
  return Object.fromEntries(run.results.map((result) => [result.fixtureId, result.verdict.reason]));
}

describe("The Resetting Replicant", () => {
  it("fails because local variable resets to 1 each turn, stepping south into a trap", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      staircase: "stepped-on-trap",
      "grand-staircase": "stepped-on-trap",
    });
  });

  it("passes both fixtures when state.turn is used to alternate steps", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      staircase: "reached-exit",
      "grand-staircase": "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
