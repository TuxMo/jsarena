import Phaser from "phaser";
import { ArenaScene, type Stage } from "./arena-scene";
import type { Presentation } from "./presentation";
export type PresentOptions = { readonly animate: boolean; readonly durationMilliseconds?: number };
export class TurnDuration {
  static readonly DEFAULT = new TurnDuration(320);
  private constructor(private readonly value: number) {}
  milliseconds(): number {
    return this.value;
  }
}
export class ArenaRenderer {
  private constructor(
    private readonly game: Phaser.Game,
    private readonly scene: ArenaScene,
  ) {}
  static async create(parent: HTMLElement): Promise<ArenaRenderer> {
    const scene = new ArenaScene();
    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent,
      width: scene.size(),
      height: scene.size(),
      transparent: true,
      banner: false,
      audio: { noAudio: true },
      scene,
    });
    await scene.ready;
    return new ArenaRenderer(game, scene);
  }
  load(stage: Stage): Promise<void> {
    return this.scene.stage(stage);
  }
  present(presentation: Presentation, options: PresentOptions): Promise<void> {
    const { animate, durationMilliseconds } = options;
    const duration = durationMilliseconds ?? TurnDuration.DEFAULT.milliseconds();
    this.scene.show(presentation, { animate, durationMilliseconds: duration });
    return this.#afterRender();
  }
  destroy(): Promise<void> {
    const destroyed = this.#afterDestroy();
    this.game.destroy(true);
    return destroyed;
  }
  #afterRender(): Promise<void> {
    const { events } = this.game;
    const { Events } = Phaser.Core;
    return new Promise((resolve) => {
      events.once(Events.POST_RENDER, () => resolve());
    });
  }
  #afterDestroy(): Promise<void> {
    const { events } = this.game;
    const { Events } = Phaser.Core;
    return new Promise((resolve) => {
      events.once(Events.DESTROY, () => queueMicrotask(resolve));
    });
  }
}
