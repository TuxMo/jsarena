import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { MutatingMimic } from "@src/core/challenges/lessons/library/mutating-mimic";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const mutatingMimic = new MutatingMimic().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(mutatingMimic);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: mutatingMimic,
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

describe("The Mutating Mimic", () => {
  it("fails because path.reverse() mutates path in place, turning path[0] into south and stepping on trap", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "tomb-path": "stepped-on-trap",
      "hall-path": "stepped-on-trap",
    });
  });

  it("passes both fixtures when reversing a shallow copy preserves path[0] as east", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "tomb-path": "reached-exit",
      "hall-path": "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
