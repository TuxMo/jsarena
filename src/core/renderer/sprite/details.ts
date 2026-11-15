import type Phaser from "phaser";
import type { HealthBar } from "../health-bar";
import type { PresentedActor } from "../presentation";
import type { AppearanceTextures } from "../textures";
export class SpriteFace {
  constructor(
    private readonly face: Phaser.GameObjects.Image,
    private readonly textures: AppearanceTextures,
  ) {}
  turn(actor: PresentedActor, shift: number): void {
    const { gaze, expression } = actor;
    this.face.setTexture(this.textures.key(expression));
    this.face.setPosition(gaze.x * shift, (gaze.y - 1) * shift);
  }
}
export class SpriteCaption {
  constructor(
    private readonly label: Phaser.GameObjects.Text,
    private readonly health: HealthBar,
  ) {}
  show(actor: PresentedActor): void {
    this.label.setText(actor.label);
    this.health.show(actor.health, actor.maxHealth);
  }
}
export class SpriteDetails {
  constructor(
    private readonly face: SpriteFace,
    private readonly caption: SpriteCaption,
  ) {}
  show(actor: PresentedActor, shift: number): void {
    this.caption.show(actor);
    this.face.turn(actor, shift);
  }
}
