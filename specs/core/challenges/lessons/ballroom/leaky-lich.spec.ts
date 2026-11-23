import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { LeakyLich } from "@src/core/challenges/lessons/ballroom/leaky-lich";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const leakyLich = new LeakyLich().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(leakyLich);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: leakyLich,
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

describe("The Leaky Lich", () => {
  it("faults on turn 1 because reduce on empty array throws a TypeError", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "crypt-hall": "faulted",
      "chamber-approach": "faulted",
    });
  });

  it("passes both fixtures when guarding against empty nearby enemies", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "crypt-hall": "targets-defeated",
      "chamber-approach": "targets-defeated",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
