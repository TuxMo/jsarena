import Phaser from "phaser";
import { COMBATANT_ROLES, type CombatantRole } from "../replay/record";

export const ROLE_COLORS: Readonly<Record<CombatantRole, number>> = {
  [COMBATANT_ROLES.player]: 0x7cf5ff,
  [COMBATANT_ROLES.opponent]: 0xff7ab8,
  [COMBATANT_ROLES.dummy]: 0xb9b2cf,
};

const LABEL_COLORS = { text: "#f4f1ff", outline: "#14101f" } as const;

const LAYER_SCALE = 0.78;

export const LAYER_LIFT = -0.05;

const MARKER = {
  line: 3,
  radius: 0.34,
  y: 0.28,
  diamondHeight: 0.35,
  badgeHalfHeight: 0.3,
} as const;

const LABEL_FONT = { minimumPixels: 11, ratio: 0.16, outline: 3 } as const;

type Outline = (marker: Phaser.GameObjects.Graphics, radius: number, y: number) => void;

const OUTLINES: Readonly<Record<CombatantRole, Outline>> = {
  [COMBATANT_ROLES.player]: (marker, radius, y) => {
    const points = [
      new Phaser.Math.Vector2(0, y - radius * MARKER.diamondHeight),
      new Phaser.Math.Vector2(radius, y),
      new Phaser.Math.Vector2(0, y + radius * MARKER.diamondHeight),
      new Phaser.Math.Vector2(-radius, y),
    ];
    marker.strokePoints(points, true);
  },
  [COMBATANT_ROLES.opponent]: (marker, radius, y) =>
    marker.strokeRect(
      -radius,
      y - radius * MARKER.badgeHalfHeight,
      radius * 2,
      radius * MARKER.badgeHalfHeight * 2,
    ),
  [COMBATANT_ROLES.dummy]: (marker, radius, y) =>
    marker.strokeEllipse(0, y, radius * 2, radius * MARKER.badgeHalfHeight * 2),
};

export function roleMarker(
  scene: Phaser.Scene,
  role: CombatantRole,
  size: number,
): Phaser.GameObjects.Graphics {
  const marker = scene.add.graphics();
  marker.lineStyle(MARKER.line, ROLE_COLORS[role]);
  OUTLINES[role](marker, size * MARKER.radius, size * MARKER.y);
  return marker;
}

export function layerImage(
  scene: Phaser.Scene,
  key: string,
  size: number,
): Phaser.GameObjects.Image {
  const image = scene.add.image(0, size * LAYER_LIFT, key);
  return image.setDisplaySize(size * LAYER_SCALE, size * LAYER_SCALE);
}

export function labelStyle(size: number): Phaser.Types.GameObjects.Text.TextStyle {
  return {
    fontFamily: "system-ui, sans-serif",
    fontSize: `${Math.max(LABEL_FONT.minimumPixels, Math.round(size * LABEL_FONT.ratio))}px`,
    color: LABEL_COLORS.text,
    stroke: LABEL_COLORS.outline,
    strokeThickness: LABEL_FONT.outline,
  };
}
