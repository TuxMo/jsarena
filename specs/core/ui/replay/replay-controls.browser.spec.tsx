import { specActor, specArena } from "@specs/helpers/game/arena";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { ReplayBuilder } from "@src/core/replay/record";
import { Playback } from "@src/core/ui/replay/playback";
import { Position } from "@src/core/ui/replay/position";
import { ReplayControls } from "@src/core/ui/replay/replay-controls";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const initial = specArena(["..."], [specActor("hero", { x: 0, y: 0 })]);

const replay = new ReplayBuilder({
  scenario: { id: "spec", version: 1 },
  seed: 1,
  combatants: [],
  match: {
    initial,
    turns: [1, 2].map((round) => ({
      round,
      actorId: "hero",
      decision: { kind: "action" as const, action: { type: "wait" as const } },
      logs: [],
      events: [{ kind: "waited" as const, actorId: "hero" }],
    })),
    final: initial,
    verdict: undefined,
  },
}).build();

function at(index: number, playing = false): Playback {
  const start = Playback.start(replay, playing);
  return start.moved(new Position(index, start.position.pace));
}

describe("ReplayControls", () => {
  it.each([
    ["Restart", "restart"],
    ["Previous turn", "previous"],
    ["Next turn", "next"],
    ["Play", "play"],
  ])("sends %s as the %s action", async (name, type) => {
    const dispatch = vi.fn();
    await render(<ReplayControls playback={at(1)} dispatch={dispatch} />);
    await userEvent.click(page.getByRole("button", { name }));
    expect(dispatch).toHaveBeenCalledWith({ type });
  });

  it.each([
    ["Restart", "↺"],
    ["Previous turn", "⏮"],
    ["Play", "▶"],
    ["Next turn", "⏭"],
  ])("shows %s as a stable icon with a tooltip", async (name, icon) => {
    await render(<ReplayControls playback={at(1)} dispatch={vi.fn()} />);
    const button = page.getByRole("button", { name });
    await expect.element(button).toHaveTextContent(icon);
    await expect.element(button).toHaveAttribute("title", name);
  });

  it("offers Pause while playing", async () => {
    const dispatch = vi.fn();
    await render(<ReplayControls playback={at(1, true)} dispatch={dispatch} />);
    await userEvent.click(page.getByRole("button", { name: "Pause" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "pause" });
    await expect.element(page.getByRole("button", { name: "Pause" })).toHaveTextContent("⏸");
  });

  it("marks stepping before the first turn or past the last as unavailable", async () => {
    const { rerender } = await render(<ReplayControls playback={at(0)} dispatch={vi.fn()} />);
    await expect.element(page.getByRole("button", { name: "Previous turn" })).toBeDisabled();
    await rerender(<ReplayControls playback={at(2)} dispatch={vi.fn()} />);
    await expect.element(page.getByRole("button", { name: "Next turn" })).toBeDisabled();
  });

  it("changes the playback speed", async () => {
    const dispatch = vi.fn();
    await render(<ReplayControls playback={at(1)} dispatch={dispatch} />);
    await userEvent.click(page.getByLabelText(/^Speed:/).element());
    await userEvent.click(page.getByRole("option", { name: "4×" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "speed", speed: 4 });
  });

  it("groups the controls under a name for assistive technology", async () => {
    await render(<ReplayControls playback={at(1)} dispatch={vi.fn()} />);
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
  });
  it("starts a fresh execution when playback is stale", async () => {
    const onPlay = vi.fn();
    await render(
      <ReplayControls
        playback={at(1)}
        dispatch={vi.fn()}
        launch={{ required: true, running: false, available: true, onPlay, onStop: vi.fn() }}
      />,
    );
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    expect(onPlay).toHaveBeenCalledOnce();
  });

  it("stops an execution from the stable playback position", async () => {
    const onStop = vi.fn();
    await render(
      <ReplayControls
        playback={at(1)}
        dispatch={vi.fn()}
        launch={{ required: true, running: true, available: true, onPlay: vi.fn(), onStop }}
      />,
    );
    await userEvent.click(page.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledOnce();
  });
});
