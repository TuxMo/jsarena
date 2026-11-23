import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { WallBumper } from "@src/core/challenges/lessons/colosseum/wall-bumper";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const wallBumper = new WallBumper().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(wallBumper);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: wallBumper,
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

describe("The Wall-Bumper's Escape", () => {
  it("fails with out-of-rounds because greedy movement gets trapped against obstacles", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "pillar-chamber": "out-of-rounds",
      barricade: "out-of-rounds",
    });
  });

  it("passes both fixtures when fallback steering detours around obstacles", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "pillar-chamber": "reached-exit",
      barricade: "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
