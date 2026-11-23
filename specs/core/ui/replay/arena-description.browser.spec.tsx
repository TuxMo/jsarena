import { render, unmountAll } from "@specs/helpers/ui/render";
import type { Presentation } from "@src/core/renderer/presentation";
import { ArenaDescription } from "@src/core/ui/replay/arena-description";
import { afterEach, describe, expect, it } from "vitest";

afterEach(unmountAll);

const presentation: Presentation = {
  round: 2,
  actors: [
    {
      actorId: "hero",
      role: "player",
      label: "You",
      appearance: {
        seed: 1,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      },
      position: { x: 1, y: 2 },
      health: 8,
      maxHealth: 10,
      status: "active",
      expression: "neutral",
      gaze: { x: 0, y: 0 },
    },
  ],
  highlights: [{ x: 3, y: 0 }],
};

const board = { rows: ["...", "..."] };

function items(container: HTMLElement): (string | null)[] {
  return [...container.querySelectorAll("li")].map((item) => item.textContent);
}

describe("ArenaDescription", () => {
  it("lists the map size, each monster and each marked cell in words", async () => {
    const { container } = await render(
      <ArenaDescription board={board} presentation={presentation} />,
    );
    expect(items(container)).toEqual([
      "The map is 3 columns wide and 2 rows tall.",
      "You at column 1, row 2, health 8 of 10, looking neutral.",
      "Marked cell: column 3, row 0.",
    ]);
  });

  it("describes where the exit, traps and walls are", async () => {
    const mapped = { rows: ["#^.", "^.E"] };
    const { container } = await render(
      <ArenaDescription board={mapped} presentation={{ ...presentation, highlights: [] }} />,
    );
    expect(items(container).slice(0, 4)).toEqual([
      "The map is 3 columns wide and 2 rows tall.",
      "Exit: column 2, row 1.",
      "Traps: column 1, row 0; column 0, row 1.",
      "Walls: column 0, row 0.",
    ]);
  });

  it("is hidden visually and kept for screen readers", async () => {
    const { container } = await render(
      <ArenaDescription board={board} presentation={presentation} />,
    );
    expect(container.querySelector("figcaption")?.className).toBe("visually-hidden");
  });
});
