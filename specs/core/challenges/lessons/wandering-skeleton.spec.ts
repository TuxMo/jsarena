import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { evaluateChallenge } from "@src/core/challenges/evaluate";
import { wanderingSkeleton } from "@src/core/challenges/lessons/wandering-skeleton";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

let runtime: StrategyRuntime;
const lesson = javascriptVariant(wanderingSkeleton);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return evaluateChallenge(
    {
      challenge: wanderingSkeleton,
      strategy: javascript(source),
      appearance: { seed: 1, generatorVersion: 1 },
    },
    runtime,
  );
}

async function verdictsFor(source: string) {
  const run = await attempt(source);
  return Object.fromEntries(run.results.map((result) => [result.fixtureId, result.verdict.reason]));
}

describe("The Wandering Skeleton", () => {
  it("shows both halves of the bug: traps in the crypt and walking off the edge", async () => {
    expect(await verdictsFor(lesson.starter)).toEqual({
      crypt: "stepped-on-trap",
      edge: "out-of-rounds",
      doorstep: "stepped-on-trap",
    });
  });

  it("does not accept a fix that only excludes traps, because the edge still fails", async () => {
    const halfFix = lesson.starter.replace(
      'return cell !== "wall";',
      'return cell !== "wall" && cell !== "trap";',
    );
    expect((await verdictsFor(halfFix)).edge).toBe("out-of-rounds");
  });

  it("walks the crypt along the safe path shown in the briefing", async () => {
    const run = await attempt(lesson.solution);
    const moves = run.results[0]?.replay.turns.flatMap((turn) =>
      turn.decision.kind === "action" && turn.decision.action.type === "move"
        ? [turn.decision.action.direction]
        : [],
    );
    expect(moves).toEqual([
      "east",
      "east",
      "south",
      "south",
      "east",
      "south",
      "east",
      "east",
      "south",
    ]);
  });

  it("offers a JavaScript variant", () => {
    expect(lesson.language).toBe("javascript");
  });
});
