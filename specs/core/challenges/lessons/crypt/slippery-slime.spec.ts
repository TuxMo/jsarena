import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { SlipperySlime } from "@src/core/challenges/lessons/crypt/slippery-slime";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const slipperySlime = new SlipperySlime().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(slipperySlime);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: slipperySlime,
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

describe("The Slippery Slime", () => {
  it("fails because switch fallthrough always slides west into the wall", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      zigzag: "out-of-rounds",
      corridor: "out-of-rounds",
    });
  });

  it("passes both fixtures when return statements prevent fallthrough", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      zigzag: "reached-exit",
      corridor: "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
