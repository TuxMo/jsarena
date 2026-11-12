import { specActor, specArena } from "@specs/helpers/game/arena";
import type { ActorState } from "@src/core/contracts/state";
import { duelReferee } from "@src/core/engine/match/duel";
import { describe, expect, it } from "vitest";

const turn = {
  round: 1,
  actorId: "hero",
  decision: { kind: "action", action: { type: "wait" } },
  logs: [],
  events: [],
} as const;

function duel(hero: Partial<ActorState>, rival: Partial<ActorState>) {
  return specArena(
    ["..."],
    [specActor("hero", { x: 0, y: 0 }, hero), specActor("rival", { x: 2, y: 0 }, rival)],
  );
}

describe("duelReferee.judge", () => {
  it("lets the match continue while both combatants are active", () => {
    expect(duelReferee.judge(duel({}, {}), turn)).toBeUndefined();
  });

  it("awards the last combatant standing", () => {
    expect(duelReferee.judge(duel({}, { status: "defeated" }), turn)).toEqual({
      winnerId: "hero",
      reason: "last-standing",
    });
  });

  it("awards the opponent of a faulted bot", () => {
    expect(duelReferee.judge(duel({ status: "faulted" }, {}), turn)).toEqual({
      winnerId: "rival",
      reason: "last-standing",
    });
  });

  it("declares no winner when nobody remains", () => {
    expect(duelReferee.judge(duel({ status: "faulted" }, { status: "defeated" }), turn)).toEqual({
      winnerId: undefined,
      reason: "no-survivors",
    });
  });
});

describe("duelReferee.conclude", () => {
  it("awards higher remaining health at the round cap", () => {
    expect(duelReferee.conclude(duel({ health: 3 }, { health: 7 }))).toEqual({
      winnerId: "rival",
      reason: "higher-health",
    });
  });

  it("draws on equal health at the round cap", () => {
    expect(duelReferee.conclude(duel({ health: 5 }, { health: 5 }))).toEqual({
      winnerId: undefined,
      reason: "equal-health",
    });
  });
});
