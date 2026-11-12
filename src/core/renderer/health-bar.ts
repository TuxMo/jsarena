import type Phaser from "phaser";
import { labelStyle } from "./sprite-parts";

const HEALTH_COLORS = { back: 0x14101f, fill: 0x3ddc84 } as const;

const BAR = { y: 0.4, width: 0.7, height: 0.08, text: 0.8 } as const;

export class HealthBar {
  readonly #fill: Phaser.GameObjects.Rectangle;
  readonly #text: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, container: Phaser.GameObjects.Container, size: number) {
    const { back, fill, text } = barParts(scene, size);
    this.#fill = fill;
    this.#text = text;
    container.add([back, fill, text]);
  }

  show(health: number, maxHealth: number): void {
    this.#fill.setScale(Math.max(0, health / maxHealth), 1);
    this.#text.setText(`${health}/${maxHealth}`);
  }
}

function barParts(scene: Phaser.Scene, size: number) {
  const [y, width, height] = [size * BAR.y, size * BAR.width, size * BAR.height];
  const back = scene.add.rectangle(0, y, width, height, HEALTH_COLORS.back);
  const fill = scene.add.rectangle(-width / 2, y, width, height, HEALTH_COLORS.fill);
  const text = scene.add.text(0, y, "", labelStyle(size * BAR.text));
  return { back, fill: fill.setOrigin(0, 0.5), text: text.setOrigin(0.5, 0.5) };
}
