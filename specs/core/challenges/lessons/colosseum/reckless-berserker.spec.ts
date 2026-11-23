import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { RecklessBerserker } from "@src/core/challenges/lessons/colosseum/reckless-berserker";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const recklessBerserker = new RecklessBerserker().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(recklessBerserker);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: recklessBerserker,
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

describe("The Reckless Berserker", () => {
  it("fails with attacked-bystander when striking the adjacent bystander ghost", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "crowded-arena": "attacked-bystander",
      courtyard: "attacked-bystander",
    });
  });

  it("passes both fixtures when filtering by target ID prefix", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "crowded-arena": "targets-defeated",
      courtyard: "targets-defeated",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
