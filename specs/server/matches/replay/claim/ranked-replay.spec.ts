import { blockedNorth, specDuelReplay } from "@specs/helpers/game/duel";
import { Outcome } from "@src/core/rating/outcome";
import { RankedReplay } from "@src/server/matches/replay/claim/ranked-replay";
import { describe, expect, it } from "vitest";

const wire = (value: unknown): Record<string, unknown> => JSON.parse(JSON.stringify(value));
const replayWith = (verdict: { winnerId: string | undefined; reason: string }) =>
  wire({ ...specDuelReplay([blockedNorth(1)]), verdict });
const withRoles = (first: string, second: string) => {
  const replay = replayWith({ winnerId: "player", reason: "last-standing" });
  const [one, two] = replay.combatants as Record<string, unknown>[];
  return {
    ...replay,
    combatants: [
      { ...one, role: first },
      { ...two, role: second },
    ],
  };
};

describe("RankedReplay.read", () => {
  it("scores a win when the player combatant is the winner", () => {
    const parsed = RankedReplay.read(replayWith({ winnerId: "player", reason: "last-standing" }));
    expect([parsed.outcome(), parsed.winner()]).toEqual([Outcome.WIN, "challenger"]);
  });

  it("scores a loss when the opponent combatant is the winner", () => {
    const parsed = RankedReplay.read(replayWith({ winnerId: "rival", reason: "last-standing" }));
    expect([parsed.outcome(), parsed.winner()]).toEqual([Outcome.LOSS, "opponent"]);
  });

  it("scores a draw when the verdict names no winner", () => {
    const parsed = RankedReplay.read(replayWith({ winnerId: undefined, reason: "equal-health" }));
    expect([parsed.outcome(), parsed.winner()]).toEqual([Outcome.DRAW, "draw"]);
  });

  it("keeps the validated replay for storage", () => {
    const replay = replayWith({ winnerId: "player", reason: "last-standing" });
    expect(RankedReplay.read(replay).seed()).toBe(1);
  });

  it.each([
    ["a winner who fought nobody", replayWith({ winnerId: "ghost", reason: "last-standing" })],
    ["two player combatants", withRoles("player", "player")],
    ["two opponent combatants", withRoles("opponent", "opponent")],
    ["a dummy opponent", withRoles("player", "dummy")],
    ["a replay that fails the shape", { nothing: true }],
  ])("rejects %s as replay.invalid", (_label, candidate) => {
    expect(() => RankedReplay.read(candidate)).toThrow(
      expect.objectContaining({ code: "replay.invalid", status: 400 }),
    );
  });

  it("rejects two combatants that share one actor id", () => {
    const replay = replayWith({ winnerId: "player", reason: "last-standing" });
    const [one, two] = replay.combatants as Record<string, unknown>[];
    const clash = { ...replay, combatants: [one, { ...two, actorId: "player" }] };
    expect(() => RankedReplay.read(clash)).toThrow(
      expect.objectContaining({ code: "replay.invalid" }),
    );
  });
});
