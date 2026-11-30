import { AppearanceGenerator } from "@src/core/appearance/generator";
import { ArenaScene } from "@src/core/renderer/arena-scene";
import { AppearanceTextures } from "@src/core/renderer/textures";
import type { Combatant } from "@src/core/replay/record";
import Phaser from "phaser";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const hero: Combatant = {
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
};
const ghost: Combatant = {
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
};

let game: Phaser.Game;
let scene: ArenaScene;

beforeEach(async () => {
  scene = new ArenaScene();
  game = new Phaser.Game({
    type: Phaser.CANVAS,
    width: scene.size(),
    height: scene.size(),
    banner: false,
    audio: { noAudio: true },
    scene,
  });
  await scene.ready;
});

afterEach(() => {
  game.destroy(true);
});

function keysFor(combatant: Combatant): string[] {
  const textures = new AppearanceTextures(
    AppearanceGenerator.CURRENT.generate(combatant.appearance),
  );
  return (["body", "neutral", "focused", "confused", "stunned", "joyful"] as const).map((layer) =>
    textures.key(layer),
  );
}

function textsIn(objects: readonly Phaser.GameObjects.GameObject[]): string[] {
  return objects.flatMap((object) => {
    if (object instanceof Phaser.GameObjects.Text) {
      return [object.text];
    }
    return object instanceof Phaser.GameObjects.Container ? textsIn(object.list) : [];
  });
}

describe("ArenaScene.show", () => {
  it("labels each monster with its player-facing name, not its internal ID", async () => {
    await scene.stage({ board: { rows: ["..."] }, combatants: [hero] });
    const actor = {
      actorId: "hero",
      role: "player",
      label: "You",
      appearance: hero.appearance,
      position: { x: 0, y: 0 },
      health: 10,
      maxHealth: 10,
      status: "active",
      expression: "neutral",
      gaze: { x: 0, y: 0 },
    } as const;
    scene.show(
      { round: 1, actors: [actor], highlights: [] },
      { animate: false, durationMilliseconds: 0 },
    );
    expect(textsIn(scene.children.list)).toContain("You");
  });

  it("ignores a presentation that arrives before any stage is loaded", () => {
    expect(() =>
      scene.show(
        { round: 1, actors: [], highlights: [{ x: 0, y: 0 }] },
        { animate: false, durationMilliseconds: 0 },
      ),
    ).not.toThrow();
  });
});

describe("ArenaScene.stage", () => {
  it("loads a body and five face textures for each combatant", async () => {
    await scene.stage({ board: { rows: ["..."] }, combatants: [hero, ghost] });
    expect([...keysFor(hero), ...keysFor(ghost)].every((key) => scene.textures.exists(key))).toBe(
      true,
    );
  });

  it("removes the textures of combatants who leave the stage", async () => {
    await scene.stage({ board: { rows: ["..."] }, combatants: [hero, ghost] });
    await scene.stage({ board: { rows: ["..."] }, combatants: [hero] });
    expect([
      keysFor(hero).every((key) => scene.textures.exists(key)),
      keysFor(ghost).some((key) => scene.textures.exists(key)),
    ]).toEqual([true, false]);
  });

  it("keeps the textures of combatants who stay", async () => {
    await scene.stage({ board: { rows: ["..."] }, combatants: [hero] });
    await scene.stage({ board: { rows: ["...."] }, combatants: [hero] });
    expect(keysFor(hero).every((key) => scene.textures.exists(key))).toBe(true);
  });
  it("layers the plane and highlights below monsters and foreground masonry above them", async () => {
    await scene.stage({ board: { rows: [".."] }, combatants: [hero] });
    const list = scene.children.list;
    const graphics = list.filter((object) => object instanceof Phaser.GameObjects.Graphics);
    const sprite = list.findIndex((object) => object instanceof Phaser.GameObjects.Container);
    expect([
      graphics.length,
      list.indexOf(graphics[2] as Phaser.GameObjects.GameObject) < sprite,
      list.indexOf(graphics[3] as Phaser.GameObjects.GameObject) > sprite,
      (graphics[3] as Phaser.GameObjects.Graphics).depth,
    ]).toEqual([4, true, true, 100]);
  });

  it("lights individual foreground stones instead of drawing flat rails", async () => {
    await scene.stage({ board: { rows: [".."] }, combatants: [hero] });
    const graphics = scene.children.list.filter(
      (object) => object instanceof Phaser.GameObjects.Graphics,
    );
    expect((graphics[3] as Phaser.GameObjects.Graphics).commandBuffer).toContain(0x514363);
  });

  it("shades an offset face beneath every foreground stone", async () => {
    await scene.stage({ board: { rows: [".."] }, combatants: [hero] });
    const graphics = scene.children.list.filter(
      (object) => object instanceof Phaser.GameObjects.Graphics,
    );
    expect((graphics[3] as Phaser.GameObjects.Graphics).commandBuffer).toContain(0x211a30);
  });

  it("bevels playable floor cells with a lighter edge", async () => {
    await scene.stage({ board: { rows: [".."] }, combatants: [hero] });
    const graphics = scene.children.list.filter(
      (object) => object instanceof Phaser.GameObjects.Graphics,
    );
    expect((graphics[1] as Phaser.GameObjects.Graphics).commandBuffer).toContain(0x182b49);
  });

  it("gives the rear arena boundary a curved illuminated crown", async () => {
    await scene.stage({ board: { rows: [".."] }, combatants: [hero] });
    const graphics = scene.children.list.filter(
      (object) => object instanceof Phaser.GameObjects.Graphics,
    );
    expect((graphics[0] as Phaser.GameObjects.Graphics).commandBuffer).toContain(0x75f2ee);
  });
});
