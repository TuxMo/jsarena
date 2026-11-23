import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { AmnesiacApparition } from "@src/core/challenges/lessons/library/amnesiac-apparition";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const amnesiacApparition = new AmnesiacApparition().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(amnesiacApparition);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: amnesiacApparition,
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

describe("The Amnesiac Apparition", () => {
  it("fails because includes({x, y}) compares object identity, stepping east into the trap", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "known-traps": "stepped-on-trap",
      "cavern-traps": "stepped-on-trap",
    });
  });

  it("passes both fixtures when some compares coordinate values", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "known-traps": "reached-exit",
      "cavern-traps": "reached-exit",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
