import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { AbyssStalker } from "@src/core/challenges/lessons/crypt/abyss-stalker";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const abyssStalker = new AbyssStalker().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(abyssStalker);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: abyssStalker,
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

describe("The Abyss Stalker", () => {
  it("faults on the northern ledge fixture because cells[-1][x] throws TypeError", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "northern-ledge": "faulted",
      "sunken-chasm": "faulted",
    });
  });

  it("passes both fixtures when optional chaining safely returns undefined", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "northern-ledge": "reached-exit",
      "sunken-chasm": "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
