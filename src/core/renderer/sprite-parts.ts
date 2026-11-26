import type Phaser from "phaser";
import type { CombatantRoleName } from "../replay/record";
import { RoleLooks } from "./parts/role-looks";
export class LayerLift {
  private static readonly RATIO = -0.05;
  private constructor(private readonly size: number) {}
  static of(size: number): LayerLift {
    return new LayerLift(size);
  }
  offset(): number {
    return this.size * LayerLift.RATIO;
  }
  raisedBy(fraction: number): number {
    return this.size * (LayerLift.RATIO - fraction);
  }
}
export class LabelStyle {
  private static readonly TEXT_COLOR = "#f4f1ff";
  private static readonly OUTLINE_COLOR = "#14101f";
  private static readonly MINIMUM_PIXELS = 11;
  private static readonly RATIO = 0.16;
  private static readonly OUTLINE_THICKNESS = 3;
  constructor(private readonly size: number) {}
  style(): Phaser.Types.GameObjects.Text.TextStyle {
    const pixels = Math.max(LabelStyle.MINIMUM_PIXELS, Math.round(this.size * LabelStyle.RATIO));
    return {
      fontFamily: "system-ui, sans-serif",
      fontSize: `${pixels}px`,
      color: LabelStyle.TEXT_COLOR,
      stroke: LabelStyle.OUTLINE_COLOR,
      strokeThickness: LabelStyle.OUTLINE_THICKNESS,
    };
  }
}
export class SpriteParts {
  private static readonly SHADOW = 0x05030a;
  private static readonly LAYER_SCALE = 0.88;
  private static readonly MARKER_LINE = 3;
  private static readonly MARKER_RADIUS = 0.34;
  private static readonly MARKER_Y = 0.28;
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly size: number,
  ) {}
  roleMarker(role: CombatantRoleName): Phaser.GameObjects.Graphics {
    const { add } = this.scene;
    const marker = add.graphics();
    this.shadow(marker);
    this.outline(marker, role);
    return marker;
  }
  layerImage(key: string): Phaser.GameObjects.Image {
    const { add } = this.scene;
    const image = add.image(0, LayerLift.of(this.size).offset(), key);
    return image.setDisplaySize(
      this.size * SpriteParts.LAYER_SCALE,
      this.size * SpriteParts.LAYER_SCALE,
    );
  }
  private outline(marker: Phaser.GameObjects.Graphics, role: CombatantRoleName): void {
    const look = RoleLooks.ALL.find(role);
    marker.lineStyle(SpriteParts.MARKER_LINE, look.color);
    look.draw(marker, this.size * SpriteParts.MARKER_RADIUS, this.size * SpriteParts.MARKER_Y);
  }
  private shadow(marker: Phaser.GameObjects.Graphics): void {
    marker.fillStyle(SpriteParts.SHADOW, 0.62);
    marker.fillEllipse(0, this.size * 0.3, this.size * 0.72, this.size * 0.2);
  }
}
