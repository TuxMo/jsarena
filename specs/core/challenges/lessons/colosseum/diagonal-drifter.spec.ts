import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { DiagonalDrifter } from "@src/core/challenges/lessons/colosseum/diagonal-drifter";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const diagonalDrifter = new DiagonalDrifter().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(diagonalDrifter);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: diagonalDrifter,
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

describe("The Diagonal Drifter", () => {
  it("fails with attack-rejected because diagonal targets have distance 2", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      "corner-alcove": "attack-rejected",
      "diagonal-cell": "attack-rejected",
    });
  });

  it("passes both fixtures when stepping orthogonally before attacking", async () => {
    expect(await verdictsFor(lesson.solution)).toEqual({
      "corner-alcove": "targets-defeated",
      "diagonal-cell": "targets-defeated",
    });
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
