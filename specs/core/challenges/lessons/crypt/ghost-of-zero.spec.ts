import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { GhostOfZero } from "@src/core/challenges/lessons/crypt/ghost-of-zero";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const ghostOfZero = new GhostOfZero().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(ghostOfZero);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: ghostOfZero,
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

describe("The Ghost of Zero", () => {
  it("fails the west exit fixture because 0 || 2 falls back to column 2", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "west-exit": "stepped-on-trap",
      "east-exit": "reached-exit",
    });
  });

  it("passes both fixtures when nullish coalescing preserves column 0", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "west-exit": "reached-exit",
      "east-exit": "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
