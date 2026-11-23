import { specActor, specArena } from "@specs/helpers/game/arena";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { ArenaRenderer } from "@src/core/renderer/arena-renderer";
import { FramePresentation } from "@src/core/renderer/presentation";
import type { Combatant } from "@src/core/replay/record";
import { ArenaCanvas } from "@src/core/ui/replay/arena-canvas";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

const combatants: Combatant[] = [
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
];
const state = specArena(["...", ".^E"], [specActor("hero", { x: 0, y: 0 }, { health: 7 })]);
const stage = { board: state.board, combatants };
const presentation = FramePresentation.of({
  frame: { turn: undefined, state },
  combatants,
  labels: new Map([["hero", "You"]]),
}).present();

describe("ArenaCanvas", () => {
  it("draws the arena into a canvas", async () => {
    const { container } = await render(
      <ArenaCanvas stage={stage} presentation={presentation} reducedMotion={true} />,
    );
    await vi.waitFor(() => expect(container.querySelector("canvas")).not.toBeNull());
  });

  it("describes the board in text for screen readers", async () => {
    await render(<ArenaCanvas stage={stage} presentation={presentation} reducedMotion={true} />);
    await expect
      .element(page.getByText("You at column 0, row 0, health 7 of 10, looking neutral."))
      .toBeInTheDocument();
  });

  it("describes highlighted cells", async () => {
    await render(
      <ArenaCanvas
        stage={stage}
        presentation={{ ...presentation, highlights: [{ x: 1, y: 0 }] }}
        reducedMotion={true}
      />,
    );
    await expect.element(page.getByText("Marked cell: column 1, row 0.")).toBeInTheDocument();
  });

  it("names the figure for assistive technology", async () => {
    await render(<ArenaCanvas stage={stage} presentation={presentation} reducedMotion={false} />);
    await expect.element(page.getByRole("figure", { name: "Arena, round 1" })).toBeInTheDocument();
  });

  it("does not redraw the same frame when only the motion settings change", async () => {
    const present = vi.spyOn(ArenaRenderer.prototype, "present");
    const canvas = (reducedMotion: boolean, durationMilliseconds: number) => (
      <ArenaCanvas
        stage={stage}
        presentation={presentation}
        reducedMotion={reducedMotion}
        durationMilliseconds={durationMilliseconds}
      />
    );
    const { rerender } = await render(canvas(false, 320));
    await vi.waitFor(() => expect(present).toHaveBeenCalledTimes(1));
    await rerender(canvas(true, 160));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(present).toHaveBeenCalledTimes(1);
    present.mockRestore();
  });
  it("keeps drawing later frames after one frame fails to draw", async () => {
    const present = vi
      .spyOn(ArenaRenderer.prototype, "present")
      .mockRejectedValueOnce(new Error("texture failed"));
    const { rerender } = await render(
      <ArenaCanvas stage={stage} presentation={presentation} reducedMotion={true} />,
    );
    await vi.waitFor(() => expect(present).toHaveBeenCalledTimes(1));
    await rerender(
      <ArenaCanvas
        stage={stage}
        presentation={{ ...presentation, round: 2 }}
        reducedMotion={true}
      />,
    );
    await vi.waitFor(() => expect(present).toHaveBeenCalledTimes(2));
    present.mockRestore();
  });
  it("draws nothing on a renderer it has already destroyed", async () => {
    const present = vi.spyOn(ArenaRenderer.prototype, "present");
    const destroy = vi.spyOn(ArenaRenderer.prototype, "destroy");
    const rendered = await render(
      <ArenaCanvas stage={stage} presentation={presentation} reducedMotion={true} />,
    );
    await rendered.rerender(
      <ArenaCanvas
        stage={stage}
        presentation={{ ...presentation, round: 2 }}
        reducedMotion={true}
      />,
    );
    await rendered.unmount();
    await vi.waitFor(() => expect(destroy).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 100));
    const lastPresent = Math.max(0, ...present.mock.invocationCallOrder);
    expect(present.mock.calls.length).toBeGreaterThan(0);
    expect(lastPresent).toBeLessThan(destroy.mock.invocationCallOrder[0] as number);
    present.mockRestore();
    destroy.mockRestore();
  });
  it("draws nothing once unmounted before the arena finished starting", async () => {
    const present = vi.spyOn(ArenaRenderer.prototype, "present");
    const destroy = vi.spyOn(ArenaRenderer.prototype, "destroy");
    const rendered = await render(
      <ArenaCanvas stage={stage} presentation={presentation} reducedMotion={true} />,
    );
    await rendered.unmount();
    await vi.waitFor(() => expect(destroy).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 200));
    const destroyedAt = destroy.mock.invocationCallOrder[0] as number;
    expect(present.mock.invocationCallOrder.filter((order) => order > destroyedAt)).toEqual([]);
    present.mockRestore();
    destroy.mockRestore();
  });
  it("removes its canvas when unmounted", async () => {
    const rendered = await render(
      <ArenaCanvas stage={stage} presentation={presentation} reducedMotion={true} />,
    );
    const { container } = rendered;
    await vi.waitFor(() => expect(container.querySelector("canvas")).not.toBeNull());
    const canvasHost = container.firstElementChild;
    await rendered.unmount();
    await vi.waitFor(() => expect(canvasHost?.querySelector("canvas") ?? null).toBeNull());
  });
});
