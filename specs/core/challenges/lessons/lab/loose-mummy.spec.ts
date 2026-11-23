import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { LooseMummy } from "@src/core/challenges/lessons/lab/loose-mummy";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const looseMummy = new LooseMummy().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(looseMummy);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: looseMummy,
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

describe("The Loose Mummy", () => {
  it("fails because 0 == false treats floor at index 0 as unsafe, stepping south into a trap", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      tomb: "stepped-on-trap",
      pyramid: "stepped-on-trap",
    });
  });

  it("passes both fixtures when includes is used", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      tomb: "reached-exit",
      pyramid: "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
