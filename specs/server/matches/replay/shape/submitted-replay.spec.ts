import { blockedNorth, specDuelReplay } from "@specs/helpers/game/duel";
import { SubmittedReplayShape } from "@src/server/matches/replay/shape/submitted-replay";
import { describe, expect, it } from "vitest";

const wire = (value: unknown): Record<string, unknown> => JSON.parse(JSON.stringify(value));
const valid = () => wire(specDuelReplay([blockedNorth(1)]));
const without = (key: string) => {
  const { [key]: _removed, ...rest } = valid();
  return rest;
};

describe("SubmittedReplayShape", () => {
  it("accepts a replay produced by the engine after a JSON round trip", () => {
    expect(new SubmittedReplayShape().parse(valid()).isAccepted()).toBe(true);
  });

  it("accepts a drawn verdict that carries no winner after a JSON round trip", () => {
    const drawn = { ...valid(), verdict: wire({ winnerId: undefined, reason: "equal-health" }) };
    expect(new SubmittedReplayShape().parse(drawn).isAccepted()).toBe(true);
  });

  it("accepts a combatant that carries a name and no language", () => {
    const [first, second] = valid().combatants as Record<string, unknown>[];
    const { language: _language, ...bare } = first as Record<string, unknown>;
    const named = { ...valid(), combatants: [{ ...bare, name: "Ada" }, second] };
    expect(new SubmittedReplayShape().parse(named).isAccepted()).toBe(true);
  });

  it.each([
    ["an unknown top-level key", { ...valid(), extra: 1 }],
    ["a missing verdict", without("verdict")],
    ["a verdict reason outside the duel reasons", { ...valid(), verdict: { reason: "cheating" } }],
    ["a verdict with an unknown key", { ...valid(), verdict: { reason: "last-standing", x: 1 } }],
    ["another schema version", { ...valid(), schemaVersion: 99 }],
    ["a fractional engine version", { ...valid(), engineVersion: 1.5 }],
    ["a seed beyond 32 bits", { ...valid(), seed: 2 ** 32 }],
    ["three combatants", { ...valid(), combatants: [1, 2, 3].map(() => wire({})) }],
    ["a combatant with an unknown role", { ...valid(), combatants: [{ role: "boss" }] }],
    ["a turn that is not a record", { ...valid(), turns: ["turn"] }],
    ["a turn with an unknown key", { ...valid(), turns: [{ ...wire(blockedNorth(1)), extra: 1 }] }],
    ["an arena with a negative health", { ...valid(), initial: badHealth() }],
    ["a non-object replay", "replay"],
  ])("rejects %s", (_label, candidate) => {
    expect(new SubmittedReplayShape().parse(candidate).isAccepted()).toBe(false);
  });

  it("rejects more turns than a match can hold", () => {
    const turns = Array.from({ length: 20_001 }, () => wire(blockedNorth(1)));
    expect(new SubmittedReplayShape().parse({ ...valid(), turns }).isAccepted()).toBe(false);
  });
});

function badHealth() {
  const initial = valid().initial as { actors: Record<string, unknown>[] };
  return { ...initial, actors: [{ ...initial.actors[0], health: -1 }] };
}
