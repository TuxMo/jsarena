import { specActor, specArena } from "@specs/helpers/game/arena";
import { Hero, ObjectiveReferees } from "@src/core/challenges/objectives";
import type { ArenaEvent } from "@src/core/contracts/event";
import type { TurnRecord } from "@src/core/contracts/turn";
import { describe, expect, it } from "vitest";

function turnWith(...events: ArenaEvent[]): TurnRecord {
  return {
    round: 1,
    actorId: Hero.ACTOR.id,
    decision: { kind: "action", action: { type: "wait" } },
    logs: [],
    events,
  };
}

const quiet = turnWith({ kind: "waited", actorId: Hero.ACTOR.id });

describe("reach-exit objective", () => {
  const referee = ObjectiveReferees.ALL.refereeFor({ kind: "reach-exit" });
  const arena = (x: number) => specArena(["..E"], [specActor(Hero.ACTOR.id, { x, y: 0 })]);

  it("passes when the hero stands on the exit", () => {
    expect(referee.judge(arena(2), quiet)).toEqual({ passed: true, reason: "reached-exit" });
  });

  it("keeps going while the hero is still on its way", () => {
    expect(referee.judge(arena(1), quiet)).toBeUndefined();
  });

  it("fails as soon as the hero springs a trap", () => {
    const sprung = turnWith({
      kind: "trap-triggered",
      actorId: Hero.ACTOR.id,
      cell: { x: 1, y: 0 },
      damage: 1,
      health: 9,
    });
    expect(referee.judge(arena(1), sprung)).toEqual({ passed: false, reason: "stepped-on-trap" });
  });

  it("fails when the hero's strategy faults", () => {
    const faulted = specArena(
      ["..E"],
      [specActor(Hero.ACTOR.id, { x: 0, y: 0 }, { status: "faulted" })],
    );
    expect(referee.judge(faulted, quiet)).toEqual({ passed: false, reason: "faulted" });
  });

  it("fails when the rounds run out", () => {
    expect(referee.conclude(arena(1))).toEqual({ passed: false, reason: "out-of-rounds" });
  });
});

describe("stay-responsive objective", () => {
  const referee = ObjectiveReferees.ALL.refereeFor({ kind: "stay-responsive" });

  it("keeps going while the hero answers in time", () => {
    expect(
      referee.judge(specArena(["."], [specActor(Hero.ACTOR.id, { x: 0, y: 0 })]), quiet),
    ).toBeUndefined();
  });

  it("fails when the hero's strategy faults", () => {
    const faulted = specArena(
      ["."],
      [specActor(Hero.ACTOR.id, { x: 0, y: 0 }, { status: "faulted" })],
    );
    expect(referee.judge(faulted, quiet)).toEqual({ passed: false, reason: "faulted" });
  });

  it("passes when the hero answered every turn", () => {
    expect(referee.conclude(specArena(["."], [specActor(Hero.ACTOR.id, { x: 0, y: 0 })]))).toEqual({
      passed: true,
      reason: "stayed-responsive",
    });
  });
});

describe("defeat-targets objective", () => {
  const referee = ObjectiveReferees.ALL.refereeFor({
    kind: "defeat-targets",
    targetIds: ["bat", "imp"],
  });
  const arena = (batStatus: "active" | "defeated", impStatus: "active" | "defeated") =>
    specArena(
      ["..."],
      [
        specActor(Hero.ACTOR.id, { x: 1, y: 0 }),
        specActor("bat", { x: 0, y: 0 }, { status: batStatus }),
        specActor("imp", { x: 2, y: 0 }, { status: impStatus }),
      ],
    );

  it("passes once every target is defeated", () => {
    expect(referee.judge(arena("defeated", "defeated"), quiet)).toEqual({
      passed: true,
      reason: "targets-defeated",
    });
  });

  it("keeps going while targets remain", () => {
    expect(referee.judge(arena("defeated", "active"), quiet)).toBeUndefined();
  });

  it("fails on the first rejected attack", () => {
    const rejected = turnWith({
      kind: "attack-rejected",
      actorId: Hero.ACTOR.id,
      targetId: "wisp",
      reason: "not-adjacent",
    });
    expect(referee.judge(arena("active", "active"), rejected)).toEqual({
      passed: false,
      reason: "attack-rejected",
    });
  });

  it("fails when the hero's strategy faults", () => {
    const faulted = specArena(
      ["..."],
      [
        specActor(Hero.ACTOR.id, { x: 1, y: 0 }, { status: "faulted" }),
        specActor("bat", { x: 0, y: 0 }),
      ],
    );
    expect(referee.judge(faulted, quiet)).toEqual({ passed: false, reason: "faulted" });
  });

  it("fails when the rounds run out with targets standing", () => {
    expect(referee.conclude(arena("defeated", "active"))).toEqual({
      passed: false,
      reason: "targets-remaining",
    });
  });

  it("passes at the end when there was nothing in reach and no attack was wasted", () => {
    const restraint = ObjectiveReferees.ALL.refereeFor({ kind: "defeat-targets", targetIds: [] });
    const arenaWithoutTargets = specArena([".."], [specActor(Hero.ACTOR.id, { x: 0, y: 0 })]);
    expect([
      restraint.judge(arenaWithoutTargets, quiet),
      restraint.conclude(arenaWithoutTargets),
    ]).toEqual([undefined, { passed: true, reason: "held-back" }]);
  });
});

describe("objective edge cases", () => {
  it("fails staying responsive when the hero is defeated", () => {
    const referee = ObjectiveReferees.ALL.refereeFor({ kind: "stay-responsive" });
    const fallen = specArena(
      ["..."],
      [specActor(Hero.ACTOR.id, { x: 0, y: 0 }, { status: "defeated" })],
    );
    expect(referee.judge(fallen, quiet)).toEqual({ passed: false, reason: "hero-defeated" });
  });

  it("fails holding back when the hero lands an attack on a monster that was not a target", () => {
    const referee = ObjectiveReferees.ALL.refereeFor({ kind: "defeat-targets", targetIds: [] });
    const arena = specArena(
      ["..."],
      [specActor(Hero.ACTOR.id, { x: 0, y: 0 }), specActor("bat", { x: 1, y: 0 })],
    );
    const struck = turnWith({
      kind: "attacked",
      actorId: Hero.ACTOR.id,
      targetId: "bat",
      damage: 2,
      health: 2,
    });
    expect(referee.judge(arena, struck)).toEqual({ passed: false, reason: "attacked-bystander" });
  });
});
