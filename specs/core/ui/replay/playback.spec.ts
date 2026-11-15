import { specActor, specArena } from "@specs/helpers/game/arena";
import type { Replay } from "@src/core/replay/record";
import { Playback } from "@src/core/ui/replay/playback";
import { describe, expect, it } from "vitest";

function replayWith(turnCount: number): Replay<unknown> {
  const initial = specArena(["..."], [specActor("hero", { x: 0, y: 0 })]);
  const turns = Array.from({ length: turnCount }, (_, index) => ({
    round: index + 1,
    actorId: "hero",
    decision: { kind: "action" as const, action: { type: "wait" as const } },
    logs: [],
    events: [{ kind: "waited" as const, actorId: "hero" }],
  }));
  return {
    schemaVersion: 1,
    engineVersion: 1,
    scenario: { id: "spec", version: 1 },
    seed: 1,
    combatants: [],
    initial,
    turns,
    verdict: undefined,
  };
}

const REPLAY = replayWith(3);

describe("Playback.start", () => {
  it("starts at the first frame, at normal speed, playing when asked", () => {
    const playback = Playback.start(REPLAY, true);
    expect([
      playback.position.index,
      playback.isPlaying(),
      playback.speed().multiplier(),
      playback.film.last() + 1,
    ]).toEqual([0, true, 1, 4]);
  });
});

describe("Film", () => {
  it("knows the last frame", () => {
    expect(Playback.start(REPLAY, false).film.last()).toBe(3);
  });
});
