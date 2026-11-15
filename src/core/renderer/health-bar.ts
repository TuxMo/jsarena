import type Phaser from "phaser";
import { LabelStyle } from "./sprite-parts";

type Frame = { readonly y: number; readonly width: number; readonly height: number };
export class HealthBar {
  private static readonly BACK_COLOR = 0x14101f;
  private static readonly FILL_COLOR = 0x3ddc84;
  private static readonly TEXT_SCALE = 0.8;
  readonly #fill: Phaser.GameObjects.Rectangle;
  readonly #text: Phaser.GameObjects.Text;
  constructor(scene: Phaser.Scene, container: Phaser.GameObjects.Container, size: number) {
    const back = this.back(scene, size);
    this.#fill = this.meter(scene, size);
    this.#text = this.caption(scene, size);
    container.add([back, this.#fill, this.#text]);
  }
  show(health: number, maxHealth: number): void {
    this.#fill.setScale(Math.max(0, health / maxHealth), 1);
    this.#text.setText(`${health}/${maxHealth}`);
  }
  private back(scene: Phaser.Scene, size: number): Phaser.GameObjects.Rectangle {
    const { add } = scene;
    const { y, width, height } = this.frame(size);
    return add.rectangle(0, y, width, height, HealthBar.BACK_COLOR);
  }
  private meter(scene: Phaser.Scene, size: number): Phaser.GameObjects.Rectangle {
    const { add } = scene;
    const { y, width, height } = this.frame(size);
    const fill = add.rectangle(-width / 2, y, width, height, HealthBar.FILL_COLOR);
    return fill.setOrigin(0, 0.5);
  }
  private caption(scene: Phaser.Scene, size: number): Phaser.GameObjects.Text {
    const { add } = scene;
    const style = new LabelStyle(size * HealthBar.TEXT_SCALE).style();
    const text = add.text(0, this.frame(size).y, "", style);
    return text.setOrigin(0.5, 0.5);
  }
  private frame(size: number): Frame {
    return { y: size * 0.4, width: size * 0.7, height: size * 0.08 };
  }
}
