import { specActor, specArena } from "@specs/helpers/game/arena";
import { isNear, pixelAt } from "@specs/helpers/ui/canvas";
import { ArenaRenderer } from "@src/core/renderer/arena-renderer";
import { ArenaScene } from "@src/core/renderer/arena-scene";
import { BoardGeometry } from "@src/core/renderer/layout";
import { FramePresentation, type PresentedActor } from "@src/core/renderer/presentation";
import type { Combatant } from "@src/core/replay/record";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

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

const PLAYER_MARKER = 0x7cf5ff;
const OPPONENT_MARKER = 0xff7ab8;
const DUMMY_MARKER = 0xb9b2cf;
const HEALTH_FILL = 0x3ddc84;
const ARENA_SIZE = new ArenaScene().size();
const GEOMETRY = BoardGeometry.of(
  { columns: 5, rows: 1 },
  { width: ARENA_SIZE, height: ARENA_SIZE },
);
const CELL = GEOMETRY.cellSize();
const ACTOR_SCALE = GEOMETRY.actorScale({ x: 0, y: 0 });
const MARKER_RADIUS = CELL * 0.34 * ACTOR_SCALE;
const MARKER_Y = CELL * 0.28 * ACTOR_SCALE;

let parent: HTMLDivElement;
let renderer: ArenaRenderer;

beforeEach(async () => {
  parent = document.createElement("div");
  document.body.append(parent);
  renderer = await ArenaRenderer.create(parent);
  await renderer.load({ board: { rows: ["....."] }, combatants });
});

afterEach(async () => {
  await renderer.destroy();
  parent.remove();
});

function center(column: number) {
  return GEOMETRY.cellCenter({ x: column, y: 0 });
}

function showWith(heroHealth: number) {
  const state = specArena(
    ["....."],
    [specActor("hero", { x: 0, y: 0 }, { health: heroHealth }), specActor("ghost", { x: 4, y: 0 })],
  );
  return renderer.present(
    FramePresentation.of({
      frame: { turn: undefined, state },
      combatants,
      labels: new Map(),
    }).present(),
    { animate: false },
  );
}

function anyNear(points: readonly (readonly [number, number])[], color: number): boolean {
  return points.some(([x, y]) => isNear(pixelAt(parent, Math.round(x), Math.round(y)), color));
}

function along(x: number, y: number): [number, number][] {
  return [0, 1, 2].map((offset) => [x + offset, y]);
}

describe("MonsterSprite", () => {
  it("marks the player with a diamond base", async () => {
    await showWith(10);
    expect(anyNear(along(center(0).x - MARKER_RADIUS, center(0).y + MARKER_Y), PLAYER_MARKER)).toBe(
      true,
    );
  });

  it("marks an opponent with a box base", async () => {
    await showWith(10);
    const leftSide = Math.round(center(4).x - MARKER_RADIUS);
    const samples = [-1, 0, 1].map(
      (offset) => [leftSide + offset, center(4).y + MARKER_Y] as const,
    );
    expect(anyNear(samples, OPPONENT_MARKER)).toBe(true);
  });

  it("marks a lesson dummy with an oval base", async () => {
    const dummy: Combatant = {
      actorId: "bat",
      role: "dummy",
      appearance: {
        seed: 33,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      },
    };
    await renderer.load({ board: { rows: ["....."] }, combatants: [dummy] });
    const state = specArena(["....."], [specActor("bat", { x: 2, y: 0 })]);
    await renderer.present(
      FramePresentation.of({
        frame: { turn: undefined, state },
        combatants: [dummy],
        labels: new Map(),
      }).present(),
      { animate: false },
    );
    expect(anyNear(along(center(2).x - MARKER_RADIUS, center(2).y + MARKER_Y), DUMMY_MARKER)).toBe(
      true,
    );
  });

  it("shows a full health bar at full health", async () => {
    await showWith(10);
    expect(
      isNear(
        pixelAt(
          parent,
          Math.round(center(0).x + CELL * 0.25 * ACTOR_SCALE),
          Math.round(center(0).y + CELL * 0.4 * ACTOR_SCALE),
        ),
        HEALTH_FILL,
      ),
    ).toBe(true);
  });

  it("empties the health bar as health drops", async () => {
    await showWith(1);
    expect(
      isNear(
        pixelAt(
          parent,
          Math.round(center(0).x + CELL * 0.25 * ACTOR_SCALE),
          Math.round(center(0).y + CELL * 0.4 * ACTOR_SCALE),
        ),
        HEALTH_FILL,
      ),
    ).toBe(false);
  });

  it("accepts every pose without failing", async () => {
    const state = specArena(
      ["....."],
      [specActor("hero", { x: 0, y: 0 }), specActor("ghost", { x: 4, y: 0 })],
    );
    const base = FramePresentation.of({
      frame: { turn: undefined, state },
      combatants,
      labels: new Map(),
    }).present();
    for (const pose of [
      "step",
      "lunge",
      "hit",
      "bump",
      "collapse",
      "stunned",
      "victory",
      "slump",
    ] as const) {
      const actors = base.actors.map((actor): PresentedActor => ({ ...actor, pose }));
      await renderer.present({ ...base, actors }, { animate: true, durationMilliseconds: 20 });
    }
    expect(parent.querySelector("canvas")).not.toBeNull();
  });
});
