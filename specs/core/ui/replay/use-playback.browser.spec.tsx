import { specActor, specArena } from "@specs/helpers/game/arena";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { type Replay, ReplayBuilder } from "@src/core/replay/record";
import type { Playback } from "@src/core/ui/replay/playback";
import { Next, type PlaybackAction } from "@src/core/ui/replay/playback-actions";
import { usePlayback } from "@src/core/ui/replay/use-playback";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(async () => {
  await unmountAll();
  vi.useRealTimers();
});

const initial = specArena(["...."], [specActor("hero", { x: 0, y: 0 })]);

function replayOf(turnCount: number): Replay<unknown> {
  return new ReplayBuilder({
    scenario: { id: "spec", version: 1 },
    seed: 1,
    combatants: [],
    match: {
      initial,
      turns: Array.from({ length: turnCount }, (_, index) => ({
        round: index + 1,
        actorId: "hero",
        decision: { kind: "action" as const, action: { type: "wait" as const } },
        logs: [],
        events: [{ kind: "waited" as const, actorId: "hero" }],
      })),
      final: initial,
      verdict: undefined,
    },
  }).build();
}

type Probe = { playback?: Playback; dispatch?: (action: PlaybackAction) => void };

function Harness({
  replay,
  autoPlay,
  probe,
}: {
  replay: Replay<unknown>;
  autoPlay: boolean;
  probe: Probe;
}) {
  const [playback, dispatch] = usePlayback(replay, autoPlay);
  probe.playback = playback;
  probe.dispatch = dispatch;
  return null;
}

describe("usePlayback", () => {
  it("advances one frame per step while playing and stops at the end", async () => {
    const probe: Probe = {};
    await render(<Harness replay={replayOf(2)} autoPlay probe={probe} />);
    await act(async () => vi.advanceTimersByTime(700));
    const middle = probe.playback?.position.index;
    await act(async () => vi.advanceTimersByTime(700));
    expect([middle, probe.playback?.position.index, probe.playback?.isPlaying()]).toEqual([
      1,
      2,
      false,
    ]);
  });

  it("stays put when not playing", async () => {
    const probe: Probe = {};
    await render(<Harness replay={replayOf(2)} autoPlay={false} probe={probe} />);
    await act(async () => vi.advanceTimersByTime(2_000));
    expect(probe.playback?.position.index).toBe(0);
  });

  it("starts over when given a different replay", async () => {
    const probe: Probe = {};
    const { rerender } = await render(
      <Harness replay={replayOf(2)} autoPlay={false} probe={probe} />,
    );
    await act(async () => probe.dispatch?.(new Next()));
    const next = replayOf(3);
    await rerender(<Harness replay={next} autoPlay={false} probe={probe} />);
    expect([probe.playback?.film.replay(), probe.playback?.position.index]).toEqual([next, 0]);
  });
});
