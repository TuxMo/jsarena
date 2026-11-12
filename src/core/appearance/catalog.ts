import type { AppearanceIdentity } from "../contracts/appearance";
import type { Coordinates } from "../contracts/state";

export const SVG_SIZE = 64;

export const CURRENT_GENERATOR_VERSION = 1;

export const EXPRESSION = {
  neutral: "neutral",
  focused: "focused",
  confused: "confused",
  stunned: "stunned",
  joyful: "joyful",
} as const;
export type Expression = (typeof EXPRESSION)[keyof typeof EXPRESSION];
export const EXPRESSIONS: readonly Expression[] = Object.values(EXPRESSION);

export const SILHOUETTES = ["skeleton", "ghost", "blob", "imp"] as const;
export type Silhouette = (typeof SILHOUETTES)[number];

export type EyeStyle = "round" | "tall" | "hollow";
export type MouthStyle = "grin" | "fangs" | "teeth";
export type Accessory = "none" | "hat" | "bow" | "horns" | "stitches";
export const NO_ACCESSORY: Accessory = "none";

export type PaletteId = "bone" | "ectoplasm" | "pumpkin" | "moonlight" | "bog" | "ember";

export type Palette = {
  readonly id: PaletteId;
  readonly body: string;
  readonly shade: string;
  readonly outline: string;
  readonly accent: string;
};

const PALETTE_BY_ID: Readonly<Record<PaletteId, Palette>> = {
  bone: { id: "bone", body: "#e8e2cf", shade: "#b9b29b", outline: "#1b1726", accent: "#7c5cff" },
  ectoplasm: {
    id: "ectoplasm",
    body: "#a8f0d6",
    shade: "#6cc7a8",
    outline: "#102a24",
    accent: "#ff7ab8",
  },
  pumpkin: {
    id: "pumpkin",
    body: "#ff9a3c",
    shade: "#d96f1c",
    outline: "#2a1406",
    accent: "#3ddc84",
  },
  moonlight: {
    id: "moonlight",
    body: "#b8c4ff",
    shade: "#8592e0",
    outline: "#141a3a",
    accent: "#ffd166",
  },
  bog: { id: "bog", body: "#9ccc65", shade: "#6e9a3c", outline: "#1a2610", accent: "#ff6b6b" },
  ember: { id: "ember", body: "#ff8f7a", shade: "#d65f4a", outline: "#2b0d0d", accent: "#ffe66d" },
};

export const PALETTES: readonly Palette[] = Object.values(PALETTE_BY_ID);

export type SilhouetteGeometry = {
  readonly outline: string;
  readonly face: Coordinates;
  readonly crown: Coordinates;
};

export const SILHOUETTE_GEOMETRY: Readonly<Record<Silhouette, SilhouetteGeometry>> = {
  skeleton: {
    outline:
      "M14 30 C14 14 22 6 32 6 C42 6 50 14 50 30 C50 38 47 42 44 44 L44 54 L20 54 L20 44 C17 42 14 38 14 30 Z",
    face: { x: 32, y: 28 },
    crown: { x: 32, y: 8 },
  },
  ghost: {
    outline:
      "M12 58 L12 28 C12 14 21 6 32 6 C43 6 52 14 52 28 L52 58 L45 52 L38 58 L32 52 L26 58 L19 52 Z",
    face: { x: 32, y: 28 },
    crown: { x: 32, y: 8 },
  },
  blob: {
    outline: "M8 50 C6 34 16 18 32 18 C48 18 58 34 56 50 C54 59 10 59 8 50 Z",
    face: { x: 32, y: 38 },
    crown: { x: 32, y: 20 },
  },
  imp: {
    outline:
      "M8 20 L20 28 C22 18 26 14 32 14 C38 14 42 18 44 28 L56 20 L48 36 C48 48 42 58 32 58 C22 58 16 48 16 36 Z",
    face: { x: 32, y: 38 },
    crown: { x: 32, y: 16 },
  },
};

export type SilhouetteParts = {
  readonly eyes: readonly EyeStyle[];
  readonly mouths: readonly MouthStyle[];
  readonly accessories: readonly Accessory[];
};

export const SILHOUETTE_PARTS: Readonly<Record<Silhouette, SilhouetteParts>> = {
  skeleton: {
    eyes: ["hollow", "round"],
    mouths: ["teeth", "grin"],
    accessories: ["none", "hat", "bow"],
  },
  ghost: {
    eyes: ["round", "tall"],
    mouths: ["grin", "fangs"],
    accessories: ["none", "hat", "bow"],
  },
  blob: {
    eyes: ["round", "tall"],
    mouths: ["grin", "fangs"],
    accessories: ["none", "horns", "stitches", "bow"],
  },
  imp: {
    eyes: ["tall", "round"],
    mouths: ["fangs", "grin"],
    accessories: ["none", "horns", "stitches"],
  },
};

export type Appearance = AppearanceIdentity & {
  readonly fallback: boolean;
  readonly silhouette: Silhouette;
  readonly paletteId: PaletteId;
  readonly eyes: EyeStyle;
  readonly mouth: MouthStyle;
  readonly accessory: Accessory;
};

export function paletteOf(appearance: Appearance): Palette {
  return PALETTE_BY_ID[appearance.paletteId];
}
