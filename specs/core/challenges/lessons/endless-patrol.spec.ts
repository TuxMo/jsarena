import { javascriptVariant } from "@specs/helpers/game/lessons";
import { javascript, realSandbox } from "@specs/helpers/platform/sandbox";
import { evaluateChallenge } from "@src/core/challenges/evaluate";
import { endlessPatrol } from "@src/core/challenges/lessons/endless-patrol";
import type { StrategyRuntime } from "@src/core/sandbox/strategy";
import { beforeAll, describe, expect, it } from "vitest";

let runtime: StrategyRuntime;
const lesson = javascriptVariant(endlessPatrol);

beforeAll(async () => {
  runtime = await realSandbox();
});

function attempt(source: string) {
  return evaluateChallenge(
    {
      challenge: endlessPatrol,
      strategy: javascript(source),
      appearance: { seed: 1, generatorVersion: 1 },
    },
    runtime,
  );
}

describe("The Endless Patrol", () => {
  it("walks two steps of the corridor, then times out on the turn east is blocked", async () => {
    const [corridor] = (await attempt(lesson.starter)).results;
    expect(corridor?.replay.turns.map((turn) => turn.events[0]?.kind)).toEqual([
      "moved",
      "moved",
      "faulted",
    ]);
  });

  it("reports the freeze as a timeout, not as a crash", async () => {
    const [corridor] = (await attempt(lesson.starter)).results;
    expect(corridor?.replay.turns.at(-1)?.decision).toMatchObject({
      kind: "fault",
      diagnostic: { kind: "timeout" },
    });
  });

  it("freezes immediately when boxed in", async () => {
    expect((await attempt(lesson.starter)).results[1]?.verdict).toEqual({
      passed: false,
      reason: "faulted",
    });
  });

  it("waits calmly when boxed in once the loop advances", async () => {
    const boxedIn = (await attempt(lesson.solution)).results[1];
    expect(boxedIn?.replay.turns.map((turn) => turn.events[0]?.kind)).toEqual([
      "waited",
      "waited",
      "waited",
      "waited",
    ]);
  });
});
