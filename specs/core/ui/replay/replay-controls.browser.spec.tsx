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

  it("offers Pause while playing", async () => {
    const dispatch = vi.fn();
    await render(<ReplayControls playback={at(1, true)} dispatch={dispatch} />);
    await userEvent.click(page.getByRole("button", { name: "Pause" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "pause" });
  });

  it("marks stepping before the first turn or past the last as unavailable", async () => {
    const { rerender } = await render(<ReplayControls playback={at(0)} dispatch={vi.fn()} />);
    await expect
      .element(page.getByRole("button", { name: "Previous turn" }))
      .toHaveAttribute("aria-disabled", "true");
    await rerender(<ReplayControls playback={at(2)} dispatch={vi.fn()} />);
    await expect
      .element(page.getByRole("button", { name: "Next turn" }))
      .toHaveAttribute("aria-disabled", "true");
  });

  it("changes the playback speed", async () => {
    const dispatch = vi.fn();
    await render(<ReplayControls playback={at(1)} dispatch={dispatch} />);
    await userEvent.selectOptions(page.getByRole("combobox", { name: "Speed" }), "4");
    expect(dispatch).toHaveBeenCalledWith({ type: "speed", speed: 4 });
  });

  it("groups the controls under a name for assistive technology", async () => {
    await render(<ReplayControls playback={at(1)} dispatch={vi.fn()} />);
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
  });
  it("keeps an end button focusable but inert when there is nowhere to step", async () => {
    const dispatch = vi.fn();
    await render(<ReplayControls playback={at(2)} dispatch={dispatch} />);
    const next = page.getByRole("button", { name: "Next turn" });
    (next.element() as HTMLButtonElement).focus();
    await userEvent.keyboard("{Enter}");
    expect([dispatch.mock.calls.length, document.activeElement === next.element()]).toEqual([
      0,
      true,
    ]);
  });
});
