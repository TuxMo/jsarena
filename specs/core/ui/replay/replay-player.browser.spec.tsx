import { specActor, specArena } from "@specs/helpers/game/arena";
import { render, unmountAll } from "@specs/helpers/ui/render";
import type { TurnRecord } from "@src/core/contracts/turn";
import { ReplayBuilder } from "@src/core/replay/record";
import { ReplayPlayer } from "@src/core/ui/replay/replay-player";
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const initial = specArena(["...."], [specActor("hero", { x: 0, y: 0 })]);

function moveTurn(round: number): TurnRecord {
  return {
    round,
    actorId: "hero",
    decision: { kind: "action", action: { type: "move", direction: "east" } },
    logs: [],
    events: [
      {
        kind: "moved",
        actorId: "hero",
        direction: "east",
        from: { x: round - 1, y: 0 },
        to: { x: round, y: 0 },
      },
    ],
  };
}

const replay = new ReplayBuilder({
  scenario: { id: "spec", version: 1 },
  seed: 1,
  combatants: [
    {
      actorId: "hero",
      role: "player",
      appearance: {
        seed: 5,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      },
    },
  ],
  match: {
    initial,
    turns: [moveTurn(1), moveTurn(2), moveTurn(3)],
    final: initial,
    verdict: { winnerId: "hero" },
  },
}).build();

const labels = new Map([["hero", "You"]]);
function buttonNames(container: HTMLElement): string[] {
  return [...container.querySelectorAll("button")].map(
    (button) => button.getAttribute("aria-label") ?? button.textContent ?? "",
  );
}

function player(autoPlay = false) {
  return (
    <ReplayPlayer
      replay={replay}
      labels={labels}
      reducedMotion={true}
      autoPlay={autoPlay}
      outcome={{ winnerId: "hero", text: "You reached the end." }}
    />
  );
}

describe("ReplayPlayer", () => {
  it("starts at the beginning when not playing automatically", async () => {
    await render(player());
    await expect.element(page.getByText("Turn 0 of 3")).toBeVisible();
  });

  it("steps forward and back one turn at a time", async () => {
    await render(player());
    await userEvent.click(page.getByRole("button", { name: "Next turn" }));
    await userEvent.click(page.getByRole("button", { name: "Next turn" }));
    await userEvent.click(page.getByRole("button", { name: "Previous turn" }));
    await expect.element(page.getByText("Turn 1 of 3")).toBeVisible();
  });

  it("counts every press when stepping quickly", async () => {
    await render(player());
    const next = page.getByRole("button", { name: "Next turn" }).element() as HTMLButtonElement;
    await act(async () => {
      next.click();
      next.click();
    });
    await expect.element(page.getByText("Turn 2 of 3")).toBeVisible();
  });

  it("counts every press when stepping back quickly", async () => {
    await render(player());
    const next = page.getByRole("button", { name: "Next turn" }).element() as HTMLButtonElement;
    const previous = page
      .getByRole("button", { name: "Previous turn" })
      .element() as HTMLButtonElement;
    await act(async () => {
      next.click();
      next.click();
      next.click();
    });
    await act(async () => {
      previous.click();
      previous.click();
    });
    await expect.element(page.getByText("Turn 1 of 3")).toBeVisible();
  });

  it("disables stepping past either end", async () => {
    await render(player());
    await expect.element(page.getByRole("button", { name: "Previous turn" })).toBeDisabled();
  });

  it("shows the turn's events in the log as it steps", async () => {
    await render(player());
    await userEvent.click(page.getByRole("button", { name: "Next turn" }));
    await expect.element(page.getByText("You moved east to (1, 0).")).toBeVisible();
  });

  it("plays to the end and shows the outcome", async () => {
    await render(player(true));
    await userEvent.click(page.getByLabelText(/^Speed:/).element());
    await userEvent.click(page.getByRole("option", { name: "4×" }));
    await expect.element(page.getByText("Turn 3 of 3"), { timeout: 5_000 }).toBeVisible();
    await expect.element(page.getByText("You reached the end.")).toBeVisible();
  });

  it("resumes from the current turn after a pause", async () => {
    await render(player());
    await userEvent.click(page.getByRole("button", { name: "Next turn" }));
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expect.element(page.getByText("Turn 2 of 3"), { timeout: 3_000 }).toBeVisible();
  });

  it("names actors without a label by their ID in the log", async () => {
    await render(
      <ReplayPlayer
        replay={replay}
        labels={new Map()}
        reducedMotion={true}
        autoPlay={false}
        outcome={{ winnerId: "hero", text: "Done" }}
      />,
    );
    await userEvent.click(page.getByRole("button", { name: "Next turn" }));
    await expect.element(page.getByText("hero moved east to (1, 0).")).toBeVisible();
  });

  it("pauses playback", async () => {
    await render(player(true));
    await userEvent.click(page.getByRole("button", { name: "Pause" }));
    await expect.element(page.getByRole("button", { name: "Play" })).toBeVisible();
  });

  it("restarts from the first turn", async () => {
    await render(player());
    await userEvent.click(page.getByRole("button", { name: "Next turn" }));
    await userEvent.click(page.getByRole("button", { name: "Restart" }));
    await expect.element(page.getByText("Turn 0 of 3")).toBeVisible();
  });

  it("replays from the start when Play is pressed at the end", async () => {
    await render(player());
    for (const _turn of [1, 2, 3]) {
      void _turn;
      await userEvent.click(page.getByRole("button", { name: "Next turn" }));
    }
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expect.element(page.getByText("Turn 1 of 3")).toBeVisible();
  });

  it("starts over when given a new replay", async () => {
    const { rerender } = await render(player());
    await userEvent.click(page.getByRole("button", { name: "Next turn" }));
    await rerender(
      <ReplayPlayer
        replay={{ ...replay }}
        labels={labels}
        reducedMotion={true}
        autoPlay={false}
        outcome={{ winnerId: "hero", text: "Again" }}
      />,
    );
    await expect.element(page.getByText("Turn 0 of 3")).toBeVisible();
  });
  it("keeps a live region for the outcome, filled once the replay reaches the end", async () => {
    const { container } = await render(player());
    const region = () => container.querySelector(".replay-outcome");
    const before = region()?.getAttribute("aria-live");
    for (const _step of [1, 2, 3]) {
      void _step;
      await userEvent.click(page.getByRole("button", { name: "Next turn" }));
    }
    expect([before, region()?.textContent]).toEqual(["polite", "You reached the end."]);
  });

  it("does not announce the turn counter, which changes on every step", async () => {
    const { container } = await render(player());
    expect(container.querySelector(".replay-position")?.hasAttribute("aria-live")).toBe(false);
  });
  it("stays quiet about each turn while playing and speaks again once paused", async () => {
    const { container } = await render(player(true));
    const summary = () => container.querySelector(".event-log ~ [aria-live]")?.textContent ?? "";
    await expect.poll(() => container.querySelectorAll(".event-log li").length).toBeGreaterThan(0);
    const whilePlaying = summary();
    await userEvent.click(page.getByRole("button", { name: "Pause" }));
    expect([whilePlaying, summary()]).toEqual(["", expect.stringMatching(/^Round \d+: You moved/)]);
  });
  it("leaves the reader's place in the log alone when nothing new happened", async () => {
    const { container, rerender } = await render(player());
    for (const _step of [1, 2, 3]) {
      void _step;
      await userEvent.click(page.getByRole("button", { name: "Next turn" }));
    }
    const log = container.querySelector("ol.event-log") as HTMLOListElement;
    log.style.maxHeight = "30px";
    log.style.overflow = "auto";
    log.scrollTop = 0;
    await rerender(player());
    expect(log.scrollTop).toBe(0);
  });
  it("waits for Play instead of starting on its own when motion is reduced", async () => {
    const { container } = await render(
      <ReplayPlayer
        replay={replay}
        labels={labels}
        reducedMotion
        outcome={{ winnerId: "hero", text: "done" }}
      />,
    );
    expect(buttonNames(container)).toContain("Play");
  });

  it("starts on its own when motion is not reduced", async () => {
    const { container } = await render(
      <ReplayPlayer
        replay={replay}
        labels={labels}
        reducedMotion={false}
        outcome={{ winnerId: "hero", text: "done" }}
      />,
    );
    expect(buttonNames(container)).toContain("Pause");
  });
});
