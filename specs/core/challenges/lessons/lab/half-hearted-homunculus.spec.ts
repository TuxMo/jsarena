import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { HalfHeartedHomunculus } from "@src/core/challenges/lessons/lab/half-hearted-homunculus";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const halfHeartedHomunculus = new HalfHeartedHomunculus().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(halfHeartedHomunculus);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: halfHeartedHomunculus,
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

describe("The Half-Hearted Homunculus", () => {
  it("fails because floating-point midpoint 2.5 never matches integer coordinate, stepping into trap", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "five-column-hall": "stepped-on-trap",
      "seven-column-hall": "stepped-on-trap",
    });
  });

  it("passes both fixtures when Math.floor truncates to the integer column index", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "five-column-hall": "reached-exit",
      "seven-column-hall": "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
