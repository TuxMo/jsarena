import { specActor, specArena } from "@specs/helpers/game/arena";
import { ArenaRenderer } from "@src/core/renderer/arena-renderer";
import { FramePresentation } from "@src/core/renderer/presentation";
import type { Combatant } from "@src/core/replay/record";
import { afterEach, describe, expect, it } from "vitest";

const combatants: Combatant[] = [
  {
    actorId: "hero",
    role: "player",
    appearance: {
      seed: 11,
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
  {
    actorId: "ghost",
    role: "opponent",
    appearance: {
      seed: 22,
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
const labels = new Map([
  ["hero", "You"],
  ["ghost", "Rival"],
]);
const state = specArena(
  ["...", "...", "..."],
  [specActor("hero", { x: 0, y: 0 }), specActor("ghost", { x: 2, y: 2 })],
);

let parent: HTMLDivElement;
let renderer: ArenaRenderer | undefined;

afterEach(async () => {
  await renderer?.destroy();
  renderer = undefined;
  parent.remove();
});

async function mounted(): Promise<ArenaRenderer> {
  parent = document.createElement("div");
  document.body.append(parent);
  renderer = await ArenaRenderer.create(parent);
  await renderer.load({ board: state.board, combatants });
  return renderer;
}

function pixelAt(x: number, y: number): number[] {
  const canvas = parent.querySelector("canvas") as HTMLCanvasElement;
  return [...(canvas.getContext("2d")?.getImageData(x, y, 1, 1).data ?? [])];
}

describe("ArenaRenderer", () => {
  it("adds one canvas to its parent", async () => {
    await mounted();
    expect(parent.querySelectorAll("canvas")).toHaveLength(1);
  });

  it("draws a monster in the occupied cell and leaves an empty cell as floor", async () => {
    const arena = await mounted();
    await arena.present(
      FramePresentation.of({ frame: { turn: undefined, state }, combatants, labels }).present(),
      {
        animate: false,
      },
    );
    expect(pixelAt(240, 240)).not.toEqual(pixelAt(80, 80));
  });

  it("presents several frames in a row without failing", async () => {
    const arena = await mounted();
    const moved = {
      ...state,
      actors: state.actors.map((actor) =>
        actor.id === "hero" ? { ...actor, position: { x: 1, y: 0 } } : actor,
      ),
    };
    const turn = {
      round: 1,
      actorId: "hero",
      decision: { kind: "action", action: { type: "move", direction: "east" } },
      logs: [],
      events: [
        {
          kind: "moved",
          actorId: "hero",
          direction: "east",
          from: { x: 0, y: 0 },
          to: { x: 1, y: 0 },
        },
      ],
    } as const;
    await arena.present(
      FramePresentation.of({ frame: { turn: undefined, state }, combatants, labels }).present(),
      {
        animate: true,
      },
    );
    await arena.present(
      FramePresentation.of({ frame: { turn, state: moved }, combatants, labels }).present(),
      {
        animate: true,
      },
    );
    await arena.present(
      FramePresentation.of({
        frame: { turn: undefined, state: moved },
        combatants,
        labels,
        outcome: { winnerId: "hero" },
      }).present(),
      { animate: false },
    );
    expect(parent.querySelector("canvas")).not.toBeNull();
  });

  it("can load a different board and cast after the first", async () => {
    const arena = await mounted();
    await arena.load({
      board: { rows: ["....", "...."] },
      combatants: [combatants[0] as Combatant],
    });
    const solo = specArena(["....", "...."], [specActor("hero", { x: 3, y: 1 })]);
    await expect(
      arena.present(
        FramePresentation.of({
          frame: { turn: undefined, state: solo },
          combatants,
          labels,
        }).present(),
        {
          animate: false,
        },
      ),
    ).resolves.toBeUndefined();
  });

  it("removes its canvas once destruction completes", async () => {
    const arena = await mounted();
    renderer = undefined;
    await arena.destroy();
    expect(parent.querySelector("canvas")).toBeNull();
  });
});
