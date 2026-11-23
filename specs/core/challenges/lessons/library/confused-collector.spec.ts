import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { ConfusedCollector } from "@src/core/challenges/lessons/library/confused-collector";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const confusedCollector = new ConfusedCollector().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(confusedCollector);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: confusedCollector,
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

describe("The Confused Collector", () => {
  it("fails with targets-remaining because filter returns an array, leaving target.id undefined", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "dungeon-cell": "targets-remaining",
      armory: "targets-remaining",
    });
  });

  it("passes both fixtures when find returns the matching enemy object directly", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "dungeon-cell": "targets-defeated",
      armory: "targets-defeated",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
