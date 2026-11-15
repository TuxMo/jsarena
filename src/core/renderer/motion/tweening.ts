import type Phaser from "phaser";
export type TweenConfig = Phaser.Types.Tweens.TweenBuilderConfig;
export class Tweening {
  constructor(private readonly container: Phaser.GameObjects.Container) {}
  add(config: TweenConfig): void {
    const { scene } = this.container;
    const { tweens } = scene;
    tweens.add(config);
  }
  stop(targets: readonly object[]): void {
    const { scene } = this.container;
    const { tweens } = scene;
    tweens.killTweensOf([...targets]);
  }
}
