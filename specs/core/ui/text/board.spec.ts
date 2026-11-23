import type { PresentedActor } from "@src/core/renderer/presentation";
import { ActorLine, HighlightLine } from "@src/core/ui/text/board";
import { describe, expect, it } from "vitest";

describe("ActorLine", () => {
  const actor: PresentedActor = {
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
    position: { x: 2, y: 3 },
    health: 8,
    maxHealth: 10,
    status: "active",
    expression: "focused",
    gaze: { x: 0, y: 0 },
  };

  it("states position, health, and expression", () => {
    expect(new ActorLine(actor).text()).toBe(
      "You at column 2, row 3, health 8 of 10, looking focused.",
    );
  });

  it("adds that a monster is defeated", () => {
    expect(new ActorLine({ ...actor, status: "defeated" }).text()).toBe(
      "You at column 2, row 3, health 8 of 10, looking focused. Defeated.",
    );
  });

  it("adds that a monster was stopped by an error", () => {
    expect(new ActorLine({ ...actor, status: "faulted" }).text()).toBe(
      "You at column 2, row 3, health 8 of 10, looking focused. Stopped by an error.",
    );
  });
});

describe("HighlightLine", () => {
  it("names a marked cell", () => {
    expect(new HighlightLine({ x: 4, y: 1 }).text()).toBe("Marked cell: column 4, row 1.");
  });
});
