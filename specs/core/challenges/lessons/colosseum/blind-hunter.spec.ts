import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { ChallengeEvaluation } from "@src/core/challenges/evaluate";
import { BlindHunter } from "@src/core/challenges/lessons/colosseum/blind-hunter";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

const blindHunter = new BlindHunter().challenge();

let runtime: StrategyRuntime;
const lesson = javascriptVariant(blindHunter);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return new ChallengeEvaluation(
    {
      challenge: blindHunter,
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

function attacksIn(
  result: Awaited<ReturnType<typeof attempt>>["results"][number] | undefined,
): string[] {
  return (result?.replay.turns ?? []).flatMap((turn) =>
    turn.decision.kind === "action" && turn.decision.action.type === "attack"
      ? [turn.decision.action.target]
      : [],
  );
}

describe("The Blind Hunter", () => {
  it("aims at the weakest enemy even when it is out of reach", async () => {
    expect(attacksIn((await attempt(lesson.starter)).results[0])).toEqual(["wisp"]);
  });

  it("explains the miss as an attack on an enemy that is not adjacent", async () => {
    const [twoShadows] = (await attempt(lesson.starter)).results;
    const heroTurn = twoShadows?.replay.turns.find((turn) => turn.actorId === "hero");
    expect(heroTurn?.events).toEqual([
      { kind: "attack-rejected", actorId: "hero", targetId: "wisp", reason: "not-adjacent" },
    ]);
  });

  it("breaks a health tie by ID, attacking the bat before the imp", async () => {
    expect(attacksIn((await attempt(lesson.solution)).results[2])).toEqual([
      "bat",
      "bat",
      "imp",
      "imp",
    ]);
  });

  it("never attacks when nothing is in reach", async () => {
    const run = await attempt(lesson.solution);
    expect([attacksIn(run.results[1]), attacksIn(run.results[3])]).toEqual([[], []]);
  });
});
