import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { NanBanshee } from "@src/core/challenges/lessons/lab/nan-banshee";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const nanBanshee = new NanBanshee().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(nanBanshee);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: nanBanshee,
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

describe("The NaN Banshee", () => {
  it("fails because NaN comparisons evaluate to false, falling through to step south on trap", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "spiked-ledge": "stepped-on-trap",
      "acid-pit": "stepped-on-trap",
    });
  });

  it("passes both fixtures when coordinates are read correctly", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "spiked-ledge": "reached-exit",
      "acid-pit": "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
