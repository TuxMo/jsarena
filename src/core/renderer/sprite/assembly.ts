import type Phaser from "phaser";
import { Expression } from "../../appearance/expression";
import { HealthBar } from "../health-bar";
import type { SpriteActor } from "../monster-sprite";
import { SpriteMotion } from "../sprite-motion";
import { LabelStyle, SpriteParts } from "../sprite-parts";
import { AppearanceTextures } from "../textures";
import { SpriteCaption, SpriteDetails, SpriteFace } from "./details";

type Layers = {
  readonly body: Phaser.GameObjects.Image;
  readonly face: Phaser.GameObjects.Image;
  readonly label: Phaser.GameObjects.Text;
};
export type AssembledSprite = { readonly motion: SpriteMotion; readonly details: SpriteDetails };
export class SpriteAssembly {
  private static readonly LABEL_OFFSET = -0.47;
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly actor: SpriteActor,
  ) {}
  assemble(size: number): AssembledSprite {
    const parts = new SpriteParts(this.scene, size);
    const textures = new AppearanceTextures(this.actor.appearance);
    const layers = this.layers(parts, textures, size);
    const container = this.container(parts, layers);
    return {
      motion: new SpriteMotion({ container, body: layers.body, size }),
      details: new SpriteDetails(
        new SpriteFace(layers.face, textures),
        this.caption(layers.label, container, size),
      ),
    };
  }
  private layers(parts: SpriteParts, textures: AppearanceTextures, size: number): Layers {
    return {
      body: parts.layerImage(textures.key("body")),
      face: parts.layerImage(textures.key(Expression.NEUTRAL.name)),
      label: this.label(size),
    };
  }
  private label(size: number): Phaser.GameObjects.Text {
    const { add } = this.scene;
    const style = new LabelStyle(size).style();
    const text = add.text(0, size * SpriteAssembly.LABEL_OFFSET, this.actor.label, style);
    return text.setOrigin(0.5, 0.5);
  }
  private container(parts: SpriteParts, layers: Layers): Phaser.GameObjects.Container {
    const { add } = this.scene;
    const marker = parts.roleMarker(this.actor.role);
    return add.container(0, 0, [marker, layers.body, layers.face, layers.label]);
  }
  private caption(
    label: Phaser.GameObjects.Text,
    container: Phaser.GameObjects.Container,
    size: number,
  ): SpriteCaption {
    return new SpriteCaption(label, new HealthBar(this.scene, container, size));
  }
}
