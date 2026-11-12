import type Phaser from "phaser";
import { type Appearance, EXPRESSION } from "../appearance/catalog";
import type { CombatantRole } from "../replay/record";
import { HealthBar } from "./health-bar";
import { type BoardLayout, cellCenter } from "./layout";
import type { PresentedActor } from "./presentation";
import { type Motion, type Movable, moveSprite } from "./sprite-motion";
import { labelStyle, layerImage, roleMarker } from "./sprite-parts";
import { textureKey } from "./textures";

export type SpriteActor = {
  readonly role: CombatantRole;
  readonly label: string;
  readonly appearance: Appearance;
};

type Look = {
  readonly face: Phaser.GameObjects.Image;
  readonly label: Phaser.GameObjects.Text;
  readonly health: HealthBar;
  readonly appearance: Appearance;
};

const GAZE_SHIFT = 0.05;

const LABEL_OFFSET = -0.47;

export class MonsterSprite {
  readonly #movable: Movable;
  readonly #look: Look;

  constructor(scene: Phaser.Scene, actor: SpriteActor, layout: BoardLayout) {
    const built = buildSprite(scene, actor, layout.cellSize);
    this.#movable = built.movable;
    this.#look = built.look;
  }

  update(actor: PresentedActor, layout: BoardLayout, motion: Motion): void {
    const { label, health } = this.#look;
    label.setText(actor.label);
    this.#turnFace(actor);
    health.show(actor.health, actor.maxHealth);
    moveSprite(this.#movable, actor, { target: cellCenter(actor.position, layout), motion });
  }

  #turnFace(actor: PresentedActor): void {
    const { face, appearance } = this.#look;
    const shift = this.#movable.size * GAZE_SHIFT;
    face.setTexture(textureKey(appearance, actor.expression));
    face.setPosition(actor.gaze.x * shift, (actor.gaze.y - 1) * shift);
  }
}

function buildSprite(scene: Phaser.Scene, actor: SpriteActor, size: number) {
  const body = layerImage(scene, textureKey(actor.appearance, "body"), size);
  const face = layerImage(scene, textureKey(actor.appearance, EXPRESSION.neutral), size);
  const label = scene.add
    .text(0, size * LABEL_OFFSET, actor.label, labelStyle(size))
    .setOrigin(0.5, 0.5);
  const container = scene.add.container(0, 0, [
    roleMarker(scene, actor.role, size),
    body,
    face,
    label,
  ]);
  return {
    movable: { container, body, size },
    look: {
      face,
      label,
      health: new HealthBar(scene, container, size),
      appearance: actor.appearance,
    },
  };
}
