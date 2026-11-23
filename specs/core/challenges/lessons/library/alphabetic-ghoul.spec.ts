import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { AlphabeticGhoul } from "@src/core/challenges/lessons/library/alphabetic-ghoul";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const alphabeticGhoul = new AlphabeticGhoul().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(alphabeticGhoul);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: alphabeticGhoul,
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

describe("The Alphabetic Ghoul", () => {
  it("fails because string sorting treats 10 HP as less than 2 HP, attacking the bystander golem", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      vault: "attacked-bystander",
      alcove: "attacked-bystander",
    });
  });

  it("passes both fixtures when a numeric difference comparator is used", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      vault: "targets-defeated",
      alcove: "targets-defeated",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
