import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { StringySpider } from "@src/core/challenges/lessons/lab/stringy-spider";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const stringySpider = new StringySpider().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(stringySpider);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: stringySpider,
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

describe("The Stringy Spider", () => {
  it("fails because string concatenation turns 1 + '1' into '11', stopping the spider", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      walkway: "out-of-rounds",
      bridge: "out-of-rounds",
    });
  });

  it("passes both fixtures when numerical addition is used", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      walkway: "reached-exit",
      bridge: "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
