import { specActor, specArena } from "@specs/helpers/game/arena";
import type { Decision } from "@src/core/contracts/decision";
import type { TurnRecord } from "@src/core/contracts/turn";
import { firstProblem } from "@src/core/replay/problems";
import { createReplay } from "@src/core/replay/record";
import { describe, expect, it } from "vitest";

const WAIT: Decision = { kind: "action", action: { type: "wait" } };
const TIMEOUT = { kind: "timeout" as const, detail: "250" };
const INVALID = { kind: "invalid-result" as const, detail: "no-result" };

function turn(actorId: string, decision: Decision): TurnRecord {
  return { round: 1, actorId, decision, logs: [], events: [] };
}

function replayOf(turns: readonly TurnRecord[]) {
  const initial = specArena(
    ["..."],
    [specActor("hero", { x: 0, y: 0 }), specActor("ghost", { x: 2, y: 0 })],
  );
  return createReplay({
    scenario: { id: "spec", version: 1 },
    seed: 1,
    combatants: [],
    match: { initial, turns, final: initial, verdict: undefined },
  });
}

describe("firstProblem", () => {
  it("finds nothing when every decision was an action", () => {
    expect(firstProblem(replayOf([turn("hero", WAIT)]), "hero")).toBeUndefined();
  });

  it("finds the actor's first invalid action", () => {
    const replay = replayOf([
      turn("hero", WAIT),
      turn("hero", { kind: "invalid", diagnostic: INVALID }),
    ]);
    expect(firstProblem(replay, "hero")).toEqual(INVALID);
  });

  it("finds the actor's first fault before any later problem", () => {
    const replay = replayOf([
      turn("hero", { kind: "fault", diagnostic: TIMEOUT }),
      turn("hero", { kind: "invalid", diagnostic: INVALID }),
    ]);
    expect(firstProblem(replay, "hero")).toEqual(TIMEOUT);
  });

  it("ignores problems that belong to other monsters", () => {
    const replay = replayOf([
      turn("ghost", { kind: "fault", diagnostic: TIMEOUT }),
      turn("hero", WAIT),
    ]);
    expect(firstProblem(replay, "hero")).toBeUndefined();
  });
});
