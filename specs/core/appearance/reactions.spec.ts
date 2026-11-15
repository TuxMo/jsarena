import { Pose, Reactions } from "@src/core/appearance/reactions";
import type { ArenaEvent } from "@src/core/contracts/event";
import type { TurnRecord } from "@src/core/contracts/turn";
import { describe, expect, it } from "vitest";

function turnWith(...events: ArenaEvent[]): TurnRecord {
  return {
    round: 1,
    actorId: "hero",
    decision: { kind: "action", action: { type: "wait" } },
    logs: [],
    events,
  };
}

const reactionsFor = (turn: TurnRecord) => Reactions.ALL.forTurn(turn);
const outcomeReactions = (actorIds: readonly string[], winnerId: string | undefined) =>
  Reactions.ALL.forOutcome(actorIds, winnerId);
describe("reactionsFor", () => {
  it("makes an attacker focus on and lunge at its target, and the target flinch", () => {
    expect(
      reactionsFor(
        turnWith({ kind: "attacked", actorId: "hero", targetId: "ghost", damage: 2, health: 8 }),
      ),
    ).toEqual([
      { actorId: "hero", expression: "focused", pose: "lunge", towardActorId: "ghost" },
      { actorId: "ghost", pose: "hit" },
    ]);
  });

  it("faces a mover in the direction it moved", () => {
    expect(
      reactionsFor(
        turnWith({
          kind: "moved",
          actorId: "hero",
          direction: "south",
          from: { x: 0, y: 0 },
          to: { x: 0, y: 1 },
        }),
      ),
    ).toEqual([{ actorId: "hero", expression: "neutral", pose: "step", facing: "south" }]);
  });

  it("confuses a blocked mover and highlights the blocking cell", () => {
    expect(
      reactionsFor(
        turnWith({
          kind: "move-blocked",
          actorId: "hero",
          direction: "east",
          cell: { x: 3, y: 0 },
          reason: "wall",
        }),
      ),
    ).toEqual([
      {
        actorId: "hero",
        expression: "confused",
        pose: "bump",
        facing: "east",
        highlightCell: { x: 3, y: 0 },
      },
    ]);
  });

  it("confuses an actor whose attack was rejected and looks toward the intended target", () => {
    expect(
      reactionsFor(
        turnWith({
          kind: "attack-rejected",
          actorId: "hero",
          targetId: "wisp",
          reason: "not-adjacent",
        }),
      ),
    ).toEqual([{ actorId: "hero", expression: "confused", towardActorId: "wisp" }]);
  });

  it("confuses an actor that returned an invalid action", () => {
    expect(
      reactionsFor(
        turnWith({
          kind: "action-invalid",
          actorId: "hero",
          diagnostic: { kind: "invalid-result", detail: "unknown-type" },
        }),
      ),
    ).toEqual([{ actorId: "hero", expression: "confused" }]);
  });

  it("stuns an actor whose strategy faulted", () => {
    expect(
      reactionsFor(
        turnWith({
          kind: "faulted",
          actorId: "hero",
          diagnostic: { kind: "timeout", detail: "250" },
        }),
      ),
    ).toEqual([{ actorId: "hero", expression: "stunned", pose: "stunned" }]);
  });

  it("hurts an actor that stepped on a trap and highlights the trap", () => {
    expect(
      reactionsFor(
        turnWith({
          kind: "trap-triggered",
          actorId: "hero",
          cell: { x: 1, y: 1 },
          damage: 1,
          health: 9,
        }),
      ),
    ).toEqual([{ actorId: "hero", pose: "hit", highlightCell: { x: 1, y: 1 } }]);
  });

  it("collapses a defeated actor", () => {
    expect(reactionsFor(turnWith({ kind: "defeated", actorId: "ghost" }))).toEqual([
      { actorId: "ghost", pose: "collapse" },
    ]);
  });

  it("relaxes an actor that waited", () => {
    expect(reactionsFor(turnWith({ kind: "waited", actorId: "hero" }))).toEqual([
      { actorId: "hero", expression: "neutral" },
    ]);
  });

  it("keeps the order of the turn's events", () => {
    const turn = turnWith(
      { kind: "attacked", actorId: "hero", targetId: "ghost", damage: 2, health: 0 },
      { kind: "defeated", actorId: "ghost" },
    );
    expect(reactionsFor(turn).map((reaction) => `${reaction.actorId}:${reaction.pose}`)).toEqual([
      "hero:lunge",
      "ghost:hit",
      "ghost:collapse",
    ]);
  });
});

describe("outcomeReactions", () => {
  it("makes winners joyful and everyone else subdued", () => {
    expect(outcomeReactions(["hero", "ghost"], "hero")).toEqual([
      { actorId: "hero", expression: "joyful", pose: "victory" },
      { actorId: "ghost", expression: "neutral", pose: "slump" },
    ]);
  });

  it("subdues everyone when nobody won", () => {
    expect(outcomeReactions(["hero", "ghost"], undefined).map((reaction) => reaction.pose)).toEqual(
      ["slump", "slump"],
    );
  });
});
describe("Pose", () => {
  it("equals itself and no other pose", () => {
    expect([Pose.STEP.equals(Pose.STEP), Pose.STEP.equals(Pose.SLUMP)]).toEqual([true, false]);
  });
});
