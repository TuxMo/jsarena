import { specActor, specArena } from "@specs/helpers/game/arena";
import type { ActorState } from "@src/core/contracts/state";
import {
  DuelReason,
  DuelReasons,
  DuelReferee,
  type DuelVerdict,
} from "@src/core/engine/match/duel";
import type { Referee } from "@src/core/engine/match/loop";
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

const duelReferee: Referee<DuelVerdict> = new DuelReferee();
describe("DuelReferee judge", () => {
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

describe("DuelReferee conclude", () => {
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
describe("DuelReasons", () => {
  it("lists every way a duel can end", () => {
    expect(DuelReasons.ALL.names()).toEqual([
      "last-standing",
      "no-survivors",
      "higher-health",
      "equal-health",
    ]);
  });
  it("equals only the reason with the same name", () => {
    expect([
      DuelReason.LAST_STANDING.equals(DuelReason.LAST_STANDING),
      DuelReason.LAST_STANDING.equals(DuelReason.EQUAL_HEALTH),
    ]).toEqual([true, false]);
  });
});
