import { specActor, specArena } from "@specs/helpers/game/arena";
import type { Replay } from "@src/core/replay/record";
import { Playback } from "@src/core/ui/replay/playback";
import {
  ChangeSpeed,
  Load,
  Next,
  Pause,
  Play,
  type PlaybackAction,
  Previous,
  Restart,
  Tick,
} from "@src/core/ui/replay/playback-actions";
import { Position } from "@src/core/ui/replay/position";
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

function at(index: number, playing = false): Playback {
  const start = Playback.start(REPLAY, playing);
  return start.moved(new Position(index, start.position.pace));
}

function applied(action: PlaybackAction, playback: Playback): readonly [number, boolean] {
  const next = action.applyTo(playback);
  return [next.position.index, next.isPlaying()];
}

describe("playback actions", () => {
  it("restarts at the first frame", () => {
    expect(applied(new Restart(), at(2))[0]).toBe(0);
  });

  it("steps back but not before the first frame", () => {
    expect([applied(new Previous(), at(2))[0], applied(new Previous(), at(0))[0]]).toEqual([1, 0]);
  });

  it("steps forward but not past the last frame", () => {
    expect([applied(new Next(), at(1))[0], applied(new Next(), at(3))[0]]).toEqual([2, 3]);
  });

  it("plays from where it is", () => {
    expect(applied(new Play(), at(1))).toEqual([1, true]);
  });

  it("plays again from the first turn when it is at the end", () => {
    expect(applied(new Play(), at(3))).toEqual([1, true]);
  });

  it("pauses", () => {
    expect(applied(new Pause(), at(1, true))[1]).toBe(false);
  });

  it("advances on each tick and stops on the last frame", () => {
    expect([applied(new Tick(), at(1, true)), applied(new Tick(), at(2, true))]).toEqual([
      [2, true],
      [3, false],
    ]);
  });

  it("changes speed", () => {
    expect(new ChangeSpeed(4).applyTo(at(1)).speed().multiplier()).toBe(4);
  });

  it("loads a new replay from the start and keeps the chosen speed", () => {
    const fast = new ChangeSpeed(2).applyTo(at(2));
    const next = replayWith(1);
    const loaded = new Load(next, true).applyTo(fast);
    expect([
      loaded.film.replay(),
      loaded.position.index,
      loaded.isPlaying(),
      loaded.speed().multiplier(),
    ]).toEqual([next, 0, true, 2]);
  });
});
