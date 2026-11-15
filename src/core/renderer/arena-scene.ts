import Phaser from "phaser";
import type { Motion } from "./motion/types";
import type { Presentation } from "./presentation";
import { type Stage, StageBuilder } from "./stage/builder";
import type { StagedArena } from "./stage/staged";
import { TextureLoader } from "./textures";

export type { Stage } from "./stage/builder";
export class ArenaScene extends Phaser.Scene {
  private static readonly SIZE = 480;
  readonly #created = Promise.withResolvers<void>();
  #staged: StagedArena | undefined;
  constructor() {
    super("arena");
  }
  get ready(): Promise<void> {
    return this.#created.promise;
  }
  size(): number {
    return ArenaScene.SIZE;
  }
  create(): void {
    this.#created.resolve();
  }
  async stage(stage: Stage): Promise<void> {
    const builder = new StageBuilder(this, stage);
    const textureKeys = await this.#load(builder);
    this.#clear(textureKeys);
    this.#staged = builder.build(textureKeys);
  }
  show(presentation: Presentation, motion: Motion): void {
    this.#staged?.show(presentation, motion);
  }
  async #load(builder: StageBuilder): Promise<ReadonlySet<string>> {
    const layers = builder.layers();
    await new TextureLoader(this.textures).load(layers);
    return new Set(layers.keys());
  }
  #clear(keep: ReadonlySet<string>): void {
    this.tweens.killAll();
    this.children.removeAll(true);
    const stale = this.#staged?.staleKeys(keep) ?? [];
    for (const key of stale) {
      this.textures.remove(key);
    }
  }
}
