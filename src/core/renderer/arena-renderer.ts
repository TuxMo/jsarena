import Phaser from "phaser";
import { ARENA_SIZE, ArenaScene, type Stage } from "./arena-scene";
import type { Presentation } from "./presentation";

export type PresentOptions = { readonly animate: boolean; readonly durationMilliseconds?: number };

export const DEFAULT_TURN_MILLISECONDS = 320;

export class ArenaRenderer {
  readonly #game: Phaser.Game;
  readonly #scene: ArenaScene;

  private constructor(game: Phaser.Game, scene: ArenaScene) {
    this.#game = game;
    this.#scene = scene;
  }

  static async create(parent: HTMLElement): Promise<ArenaRenderer> {
    const scene = new ArenaScene();
    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent,
      width: ARENA_SIZE,
      height: ARENA_SIZE,
      transparent: true,
      banner: false,
      audio: { noAudio: true },
      scene,
    });
    await scene.ready;
    return new ArenaRenderer(game, scene);
  }

  load(stage: Stage): Promise<void> {
    return this.#scene.stage(stage);
  }

  present(presentation: Presentation, options: PresentOptions): Promise<void> {
    this.#scene.show(presentation, {
      animate: options.animate,
      durationMilliseconds: options.durationMilliseconds ?? DEFAULT_TURN_MILLISECONDS,
    });
    return new Promise((resolve) => {
      this.#game.events.once(Phaser.Core.Events.POST_RENDER, () => resolve());
    });
  }

  destroy(): Promise<void> {
    const destroyed = new Promise<void>((resolve) => {
      this.#game.events.once(Phaser.Core.Events.DESTROY, () => queueMicrotask(resolve));
    });
    this.#game.destroy(true);
    return destroyed;
  }
}
