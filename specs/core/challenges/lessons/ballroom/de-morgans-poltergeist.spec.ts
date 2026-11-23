import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { DeMorgansPoltergeist } from "@src/core/challenges/lessons/ballroom/de-morgans-poltergeist";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const poltergeist = new DeMorgansPoltergeist().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(poltergeist);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: poltergeist,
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

describe("De Morgan's Poltergeist", () => {
  it("fails because !isWall || !isTrap is always true, stepping east onto traps", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "spiked-ballroom": "stepped-on-trap",
      "haunted-gallery": "stepped-on-trap",
    });
  });

  it("passes both fixtures when && correctly checks both conditions", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "spiked-ballroom": "reached-exit",
      "haunted-gallery": "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
