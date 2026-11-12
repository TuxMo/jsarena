import { specActor, specArena } from "@specs/helpers/game/arena";
import type { Replay } from "@src/core/replay/record";
import {
  animationMilliseconds,
  lastIndex,
  type Playback,
  playbackReducer,
  startPlayback,
  stepDelay,
} from "@src/core/ui/replay/playback";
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
  return { ...startPlayback({ replay: REPLAY, autoPlay: playing }), index };
}

describe("startPlayback", () => {
  it("starts at the first frame, at normal speed, playing when asked", () => {
    const playback = startPlayback({ replay: REPLAY, autoPlay: true });
    expect([playback.index, playback.playing, playback.speed, playback.frames.length]).toEqual([
      0,
      true,
      1,
      4,
    ]);
  });
});

describe("playbackReducer", () => {
  it("restarts at the first frame", () => {
    expect(playbackReducer(at(2), { type: "restart" }).index).toBe(0);
  });

  it("steps back but not before the first frame", () => {
    expect([
      playbackReducer(at(2), { type: "previous" }).index,
      playbackReducer(at(0), { type: "previous" }).index,
    ]).toEqual([1, 0]);
  });

  it("steps forward but not past the last frame", () => {
    expect([
      playbackReducer(at(1), { type: "next" }).index,
      playbackReducer(at(3), { type: "next" }).index,
    ]).toEqual([2, 3]);
  });

  it("plays from where it is", () => {
    expect(playbackReducer(at(1), { type: "play" })).toMatchObject({ index: 1, playing: true });
  });

  it("plays again from the first turn when it is at the end", () => {
    expect(playbackReducer(at(3), { type: "play" })).toMatchObject({ index: 1, playing: true });
  });

  it("pauses", () => {
    expect(playbackReducer(at(1, true), { type: "pause" }).playing).toBe(false);
  });

  it("advances on each tick and stops on the last frame", () => {
    expect([
      playbackReducer(at(1, true), { type: "tick" }),
      playbackReducer(at(2, true), { type: "tick" }),
    ]).toMatchObject([
      { index: 2, playing: true },
      { index: 3, playing: false },
    ]);
  });

  it("changes speed", () => {
    expect(playbackReducer(at(1), { type: "speed", speed: 4 }).speed).toBe(4);
  });

  it("loads a new replay from the start and keeps the chosen speed", () => {
    const fast = playbackReducer(at(2), { type: "speed", speed: 2 });
    const next = replayWith(1);
    expect(playbackReducer(fast, { type: "load", replay: next, autoPlay: true })).toMatchObject({
      replay: next,
      index: 0,
      playing: true,
      speed: 2,
    });
  });
});

describe("timing", () => {
  it("knows the last frame", () => {
    expect(lastIndex(at(0))).toBe(3);
  });

  it("shortens the step delay and the animation as speed grows", () => {
    expect([stepDelay(1), stepDelay(2), animationMilliseconds(2)]).toEqual([700, 350, 280]);
  });
});
